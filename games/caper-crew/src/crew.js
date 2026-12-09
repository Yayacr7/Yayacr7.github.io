// Caper Crew game logic: the crew, the secret Mole, guards, the Heist Meter,
// meetings and votes. No drawing here, so tests can play whole rounds in Node.
import {
  ROOMS, TASKS, ALARM_BOXES, PANEL, BELL, VAN, CAUGHT_SPOT, SPAWNS, GUARD_ROUTES,
  moveBody, sees, findPath, roomIndexAt, roomName, rng, free, R,
} from './world.js';

export const COLORS = [
  { id: 'red', name: 'Red', hex: 0xff4b4b },
  { id: 'blue', name: 'Blue', hex: 0x3d8bff },
  { id: 'green', name: 'Green', hex: 0x36d66b },
  { id: 'yellow', name: 'Yellow', hex: 0xffd23f },
  { id: 'pink', name: 'Pink', hex: 0xff6fcf },
  { id: 'orange', name: 'Orange', hex: 0xff8a2a },
  { id: 'purple', name: 'Purple', hex: 0x9b6bff },
  { id: 'cyan', name: 'Cyan', hex: 0x2fd8e0 },
];
export const HATS = ['beanie', 'cap', 'cat', 'headphones', 'tophat', 'propeller'];
export const HAT_NAMES = { beanie: 'Beanie', cap: 'Cap', cat: 'Cat ears', headphones: 'Headphones', tophat: 'Top hat', propeller: 'Propeller' };
const SKINS = [0xffd9b8, 0xf1c27d, 0xc68642, 0x8d5524, 0xe0ac69, 0xffe0c4];

export const PLAYER_SPEED = 5.0;
const BOT_SPEED = 3.7;
const HIST = 400; // room samples kept (every 0.5 s = 200 s)
const N = 6; // crew size including you
export const PLAYER_TASKS = 5;
export const PLAYER_TASK_POINTS = 8;
const BOT_TASK_POINTS = 2;
const SWIPE_POINTS = 12;

export class Heist {
  constructor(opts = {}) {
    this.seed = opts.seed ?? ((Date.now() ^ (Math.random() * 1e9)) >>> 0);
    this.r = rng(this.seed);
    this.easy = opts.difficulty === 'easy';
    this.t = 0;
    this.meter = 0;
    this.phase = 'play'; // play | meeting | over
    this.events = [];
    this.result = null;
    this.escape = false;

    // The crew: you first, then 5 computer players.
    const pickColor = COLORS.find((c) => c.id === opts.color) || COLORS[5];
    const others = this.shuffle(COLORS.filter((c) => c !== pickColor)).slice(0, N - 1);
    const hats = this.shuffle(HATS.filter((h) => h !== opts.hat));
    const skins = this.shuffle(SKINS.slice());
    this.chars = [];
    [pickColor, ...others].forEach((c, i) => {
      const s = SPAWNS[i];
      this.chars.push({
        id: i, name: c.name, colorId: c.id, color: c.hex,
        hat: i === 0 ? (opts.hat || 'beanie') : hats[(i - 1) % hats.length],
        skin: i === 0 ? (opts.skin ?? skins[0]) : skins[i % skins.length],
        isPlayer: i === 0, mole: false, status: 'active',
        x: s.x, z: s.z, heading: Math.atan2(BELL.x - s.x, BELL.z - s.z), moving: false, working: false,
        path: null, pi: 0, goal: null, timer: this.r() * 1.5, lastTask: null, repath: 0,
      });
    });
    this.moleId = 1 + Math.floor(this.r() * (N - 1));
    this.chars[this.moleId].mole = true;

    this.playerTasks = this.shuffle(TASKS.slice()).slice(0, PLAYER_TASKS).map((t) => ({ id: t.id, done: false }));
    this.bodies = [];
    this.alarm = { on: false, left: 0, fixer: -1, fixDelay: 0 };
    this.bellCooldown = 15;
    this.playerBubbleT = 0;
    this.moleCd = this.easy ? 30 : 20;
    this.lastSabotage = null;
    this.footprints = [];
    this.stats = { tasks: 0, caught: 0, meetings: 0, wrongVotes: 0 };
    this.roomHist = new Int8Array(N * HIST).fill(-3);
    this.samples = 0;
    this.sampleT = 0;
    this.sightLog = []; // {t, obs, other, room}
    this.vouchT = new Float32Array(N * N).fill(-999);
    this.guards = GUARD_ROUTES.map((route) => ({
      x: route[0].x, z: route[0].z, route, wi: 1, heading: 0, state: 'patrol', chaseT: 0, lostT: 0,
      cool: 0, path: null, pi: 0, repath: 0, alert: 0,
    }));
    this.sample();
  }

  shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  emit(type, data = {}) { this.events.push({ type, ...data }); }
  get player() { return this.chars[0]; }
  get mole() { return this.chars[this.moleId]; }
  activeCrew() { return this.chars.filter((c) => !c.mole && c.status === 'active'); }

  // ---------------- Per frame ----------------
  update(dt, input = { mx: 0, mz: 0 }) {
    if (this.phase !== 'play') return;
    this.t += dt;
    this.bellCooldown = Math.max(0, this.bellCooldown - dt);
    this.updatePlayer(dt, input);
    for (const c of this.chars) if (!c.isPlayer && c.status === 'active') this.think(c, dt);
    this.updateGuards(dt);
    if (this.alarm.on) {
      this.alarm.left -= dt;
      this.alarm.fixDelay -= dt;
      if (this.alarm.left <= 0) { this.end(false, 'alarm'); return; }
    }
    if (!this.escape) this.moleCd -= dt;
    this.sampleT += dt;
    if (this.sampleT >= 0.5) { this.sampleT -= 0.5; this.sample(); }
    this.footprints = this.footprints.filter((f) => this.t - f.t < 25);
    // crewmates notice bubbles
    for (const c of this.chars) {
      if (c.isPlayer || c.mole || c.status !== 'active') continue;
      for (const b of this.bodies) {
        if (Math.hypot(b.x - c.x, b.z - c.z) < 6 && sees(c.x, c.z, b.x, b.z)) { this.callMeeting('body', c.id, b); return; }
      }
    }
    if (this.meter >= 100 && !this.escape) {
      this.escape = true;
      this.alarm.on = false;
      this.emit('escape');
    }
    if (this.escape) {
      const p = this.player;
      if (p.status === 'active' && Math.hypot(p.x - VAN.x, p.z - VAN.z) < 2.4) { this.end(true, 'escaped'); return; }
    }
    this.checkOutnumbered();
  }

  updatePlayer(dt, input) {
    const p = this.player;
    if (p.status === 'bubbled') {
      this.playerBubbleT -= dt;
      p.moving = false;
      if (this.playerBubbleT <= 0) { p.status = 'active'; this.emit('popped'); }
      return;
    }
    const len = Math.hypot(input.mx, input.mz);
    if (len > 0.05) {
      const k = Math.min(1, len);
      const vx = (input.mx / len) * k * PLAYER_SPEED, vz = (input.mz / len) * k * PLAYER_SPEED;
      moveBody(p, vx * dt, vz * dt);
      p.heading = Math.atan2(vx, vz);
      p.moving = true;
    } else p.moving = false;
  }

  // ---------------- Computer players ----------------
  goTo(c, x, z, goal) {
    c.path = findPath(c.x, c.z, x, z);
    c.pi = 0;
    c.goal = goal;
    c.working = false;
    if (!c.path) { c.goal = null; c.timer = 0.5; }
  }

  follow(c, dt, speed) {
    if (!c.path) return true;
    let step = speed * dt;
    while (step > 0 && c.pi < c.path.length) {
      const p = c.path[c.pi];
      const dx = p.x - c.x, dz = p.z - c.z;
      const d = Math.hypot(dx, dz);
      if (d <= step) { this.stepTo(c, p.x, p.z); c.pi++; step -= d; continue; }
      this.stepTo(c, c.x + (dx / d) * step, c.z + (dz / d) * step);
      c.heading = Math.atan2(dx, dz);
      step = 0;
    }
    c.moving = c.pi < c.path.length;
    if (!c.moving) { c.path = null; return true; }
    return false;
  }

  // Move along a path, but never into a wall corner: slide instead.
  stepTo(c, x, z) {
    if (free(x, z, R - 0.1) || !free(c.x, c.z, R - 0.1)) { c.x = x; c.z = z; } else moveBody(c, x - c.x, z - c.z);
  }

  think(c, dt) {
    // Mole: a sneaky job when the cooldown is ready.
    if (c.mole && this.moleCd <= 0 && !this.escape && (!c.goal || !c.goal.sneaky)) this.planSabotage(c);
    if (c.mole && c.goal && c.goal.type === 'bubble') return this.chase(c, dt);
    // The alarm fixer drops everything.
    if (!c.mole && this.alarm.on && this.alarm.fixer === c.id && this.alarm.fixDelay <= 0 && (!c.goal || c.goal.type !== 'fix')) {
      this.goTo(c, PANEL.x, PANEL.z, { type: 'fix' });
    }
    if (this.escape && !c.mole && (!c.goal || c.goal.type !== 'escape')) this.goTo(c, VAN.x + (c.id % 3) * 0.9, VAN.z + 1.4, { type: 'escape' });
    if (c.path) {
      const arrived = this.follow(c, dt, BOT_SPEED);
      if (arrived) this.arrive(c);
      return;
    }
    c.moving = false;
    c.timer -= dt;
    if (c.timer > 0) return;
    if (c.working) { this.finishWork(c); return; }
    this.chooseNext(c);
  }

  chooseNext(c) {
    if (this.escape) return;
    if (this.r() < 0.15) {
      const room = ROOMS[Math.floor(this.r() * ROOMS.length)];
      for (let tries = 0; tries < 8; tries++) {
        const x = room.x + 1 + this.r() * (room.w - 2), z = room.z + 1 + this.r() * (room.h - 2);
        if (free(x, z)) { this.goTo(c, x, z, { type: 'wander' }); return; }
      }
    }
    const busy = new Set(this.chars.filter((o) => o !== c && o.goal && o.goal.task).map((o) => o.goal.task.id));
    const options = TASKS.filter((t) => t.id !== c.lastTask && !busy.has(t.id));
    const t = options[Math.floor(this.r() * options.length)] || TASKS[0];
    this.goTo(c, t.x, t.z, { type: 'task', task: t });
  }

  arrive(c) {
    const g = c.goal;
    c.moving = false;
    if (!g) { c.timer = 0.4; return; }
    if (g.type === 'task') { c.working = true; c.timer = 5 + this.r() * 3; c.heading = Math.atan2(0, -1); return; }
    if (g.type === 'fix') {
      if (this.alarm.on) { c.working = true; c.timer = 2.5; return; }
      c.goal = null; c.timer = 0.3; return;
    }
    if (g.type === 'alarm') { this.startAlarm(c); c.goal = null; c.timer = 0.6; return; }
    if (g.type === 'swipe') { this.trySwipe(c); c.goal = null; c.timer = 0.6; return; }
    if (g.type === 'escape') { c.timer = 99; return; }
    c.goal = null;
    c.timer = 0.4 + this.r() * 1.2;
  }

  finishWork(c) {
    const g = c.goal;
    c.working = false;
    if (g && g.type === 'fix') {
      if (this.alarm.on) { this.alarm.on = false; this.emit('fixed', { who: c.id }); }
    } else if (g && g.type === 'task') {
      c.lastTask = g.task.id;
      if (!c.mole) {
        this.addMeter(BOT_TASK_POINTS);
        this.emit('task', { who: c.id, x: c.x, z: c.z });
        for (const o of this.chars) {
          if (o === c || o.mole || o.status !== 'active' || o.isPlayer) continue;
          if (Math.hypot(o.x - c.x, o.z - c.z) < 9 && sees(o.x, o.z, c.x, c.z)) this.vouchT[o.id * N + c.id] = this.t;
        }
      }
    }
    c.goal = null;
    c.timer = 0.4 + this.r() * 1.0;
  }

  addMeter(n) { this.meter = Math.min(100, this.meter + n); }

  // ---------------- The Mole ----------------
  isolated(target) {
    for (const o of this.chars) {
      if (o === target || o.mole || o.status !== 'active') continue;
      if (Math.hypot(o.x - target.x, o.z - target.z) < 10 && sees(o.x, o.z, target.x, target.z)) return false;
    }
    return true;
  }
  playerWatching(c) {
    const p = this.player;
    return p.status === 'active' && Math.hypot(p.x - c.x, p.z - c.z) < 13 && sees(p.x, p.z, c.x, c.z);
  }

  planSabotage(m) {
    const opts = [];
    const allowPlayer = this.t > 60 && this.r() < (this.easy ? 0.2 : 0.4);
    const targets = this.chars.filter((c) => !c.mole && c.status === 'active' && (!c.isPlayer || allowPlayer) && this.isolated(c));
    if (targets.length) opts.push(['bubble', 0.55]);
    if (!this.alarm.on) opts.push(['alarm', 0.28]);
    if (this.meter >= 15) opts.push(['swipe', 0.2]);
    if (!opts.length) { this.moleCd = 4; return; }
    let pick = this.r() * opts.reduce((a, o) => a + o[1], 0);
    let type = opts[0][0];
    for (const [t, w] of opts) { if ((pick -= w) <= 0) { type = t; break; } }
    m.working = false;
    if (type === 'bubble') {
      let best = targets[0], bd = 1e9;
      for (const t of targets) { const d = Math.hypot(t.x - m.x, t.z - m.z); if (d < bd) { bd = d; best = t; } }
      m.goal = { type: 'bubble', sneaky: true, target: best.id, give: 14 };
      m.path = null;
      m.repath = 0;
    } else if (type === 'alarm') {
      let best = ALARM_BOXES[0], bd = 1e9;
      for (const a of ALARM_BOXES) { const d = Math.hypot(a.x - m.x, a.z - m.z); if (d < bd) { bd = d; best = a; } }
      this.goTo(m, best.x, best.z, { type: 'alarm', sneaky: true });
    } else {
      this.goTo(m, VAN.x + 0.5, VAN.z + 1.6, { type: 'swipe', sneaky: true });
    }
    if (!m.goal) this.moleCd = 4;
  }

  chase(m, dt) {
    const g = m.goal;
    const t = this.chars[g.target];
    g.give -= dt;
    const quit = (cd) => { m.goal = null; m.path = null; m.timer = 0.3; this.moleCd = cd; };
    if (t.status !== 'active' || g.give <= 0 || this.escape) return quit(6);
    m.repath -= dt;
    const watched = !t.isPlayer && this.playerWatching(m) && !(this.easy && this.r() < 0.3);
    if (!this.isolated(t) || watched) return quit(5);
    if (m.repath <= 0 || !m.path) { m.repath = 0.6; m.path = findPath(m.x, m.z, t.x, t.z); m.pi = 0; if (!m.path) return quit(4); }
    this.follow(m, dt, BOT_SPEED * 1.12);
    if (!m.path) m.path = null;
    if (Math.hypot(t.x - m.x, t.z - m.z) < 1.3) {
      this.bubble(t, m);
      m.goal = null; m.path = null; m.timer = 0.5;
      this.moleCd = this.easy ? 48 + this.r() * 10 : 30 + this.r() * 10;
    }
  }

  bubble(t, by) {
    const room = roomIndexAt(t.x, t.z);
    this.lastSabotage = { type: 'bubble', room, t: this.t, x: t.x, z: t.z, by: by.id, victim: t.id };
    if (t.isPlayer) {
      t.status = 'bubbled';
      t.moving = false;
      this.playerBubbleT = 8;
      this.emit('playerBubbled', { by: by.id });
      return;
    }
    t.status = 'bubbled';
    t.moving = false;
    t.path = null; t.goal = null; t.working = false;
    this.bodies.push({ id: t.id, x: t.x, z: t.z, t: this.t });
    this.emit('bubble', { who: t.id });
    this.checkOutnumbered();
  }

  startAlarm(m) {
    if (this.alarm.on || this.escape) { this.moleCd = 6; return; }
    const room = roomIndexAt(m.x, m.z);
    this.lastSabotage = { type: 'alarm', room, t: this.t, x: m.x, z: m.z, by: m.id };
    const crew = this.chars.filter((c) => !c.isPlayer && !c.mole && c.status === 'active');
    let fixer = -1, bd = 1e9;
    for (const c of crew) { const d = Math.hypot(c.x - PANEL.x, c.z - PANEL.z); if (d < bd) { bd = d; fixer = c.id; } }
    this.alarm = { on: true, left: this.easy ? 70 : 50, fixer, fixDelay: this.easy ? 18 : 22 };
    this.emit('alarm', { room });
    this.moleCd = this.easy ? 50 + this.r() * 10 : 32 + this.r() * 10;
  }

  trySwipe(m) {
    for (const o of this.chars) {
      if (o.mole || o.status !== 'active') continue;
      if (Math.hypot(o.x - m.x, o.z - m.z) < 10 && sees(o.x, o.z, m.x, m.z)) { this.moleCd = 6; return; }
    }
    const room = roomIndexAt(m.x, m.z);
    this.lastSabotage = { type: 'swipe', room, t: this.t, x: m.x, z: m.z, by: m.id };
    this.meter = Math.max(0, this.meter - SWIPE_POINTS);
    this.emit('swipe', { room });
    m.trailUntil = this.t + 14;
    this.moleCd = this.easy ? 45 + this.r() * 10 : 30 + this.r() * 10;
  }

  // ---------------- Guards ----------------
  updateGuards(dt) {
    const p = this.player;
    // the Huddle Bell is a safe spot: guards ignore anyone waiting at it
    const canSee = p.status === 'active' && this.phase === 'play' && Math.hypot(p.x - BELL.x, p.z - BELL.z) > 2.9;
    for (const g of this.guards) {
      g.cool = Math.max(0, g.cool - dt);
      g.alert = Math.max(0, g.alert - dt);
      const range = this.alarm.on ? 8 : this.easy ? 5.2 : 6.5;
      const dx = p.x - g.x, dz = p.z - g.z, d = Math.hypot(dx, dz);
      let spotted = false;
      if (canSee && g.cool <= 0 && d < range) {
        const ang = Math.atan2(dx, dz) - g.heading;
        const diff = Math.abs(Math.atan2(Math.sin(ang), Math.cos(ang)));
        spotted = (diff < 0.75 || d < 1.6) && sees(g.x, g.z, p.x, p.z);
      }
      if (g.state === 'patrol' && spotted) { g.state = 'chase'; g.chaseT = 0; g.lostT = 0; g.alert = 1.2; this.emit('spotted'); }
      const speed = g.state === 'chase' ? (this.alarm.on ? 4.9 : this.easy ? 3.9 : 4.4) : 2.1;
      if (g.state === 'chase') {
        g.chaseT += dt;
        g.lostT = spotted || (d < range && sees(g.x, g.z, p.x, p.z)) ? 0 : g.lostT + dt;
        if (g.lostT > 1.2 || g.chaseT > 5.5 || !canSee) { g.state = 'return'; g.path = null; }
        else {
          g.repath -= dt;
          if (g.repath <= 0 || !g.path) { g.repath = 0.4; g.path = findPath(g.x, g.z, p.x, p.z); g.pi = 0; }
          this.follow(g, dt, speed);
          if (d < 0.85) {
            p.x = CAUGHT_SPOT.x; p.z = CAUGHT_SPOT.z;
            this.stats.caught++;
            this.emit('caught');
            g.state = 'return'; g.path = null; g.cool = 3;
          }
        }
      }
      if (g.state === 'return') {
        if (!g.path) {
          const w = g.route[g.wi];
          g.path = findPath(g.x, g.z, w.x, w.z); g.pi = 0;
          if (!g.path) { g.x = w.x; g.z = w.z; g.state = 'patrol'; }
        }
        if (g.path && this.follow(g, dt, 2.6)) g.state = 'patrol';
      }
      if (g.state === 'patrol') {
        const w = g.route[g.wi];
        const wx = w.x - g.x, wz = w.z - g.z, wd = Math.hypot(wx, wz);
        const s = speed * dt;
        if (wd <= s) { g.x = w.x; g.z = w.z; g.wi = (g.wi + 1) % g.route.length; }
        else {
          g.x += (wx / wd) * s; g.z += (wz / wd) * s;
          const target = Math.atan2(wx, wz);
          const da = Math.atan2(Math.sin(target - g.heading), Math.cos(target - g.heading));
          g.heading += da * Math.min(1, dt * 5);
        }
      }
    }
  }

  // ---------------- Memory: who was where ----------------
  sample() {
    const k = this.samples++;
    for (const c of this.chars) this.roomHist[c.id * HIST + (k % HIST)] = c.status === 'active' ? roomIndexAt(c.x, c.z) : -3;
    if (this.moleId >= 0 && this.mole.trailUntil > this.t && this.mole.status === 'active') this.footprints.push({ x: this.mole.x, z: this.mole.z, t: this.t });
    const range = this.easy ? 11 : 9;
    for (const o of this.chars) {
      if (o.isPlayer || o.mole || o.status !== 'active') continue;
      for (const c of this.chars) {
        if (c === o || c.status !== 'active') continue;
        if (Math.hypot(c.x - o.x, c.z - o.z) < range && sees(o.x, o.z, c.x, c.z)) this.sightLog.push({ t: this.t, obs: o.id, other: c.id, room: roomIndexAt(c.x, c.z) });
      }
    }
    if (this.sightLog.length > 4000) this.sightLog = this.sightLog.filter((s) => this.t - s.t < 90);
  }
  roomAt(id, t) {
    let k = Math.round(t / 0.5);
    k = Math.min(k, this.samples - 1);
    if (this.samples - k > HIST || k < 0) return -3;
    return this.roomHist[id * HIST + (k % HIST)];
  }

  // ---------------- Player actions ----------------
  nearby() {
    const p = this.player;
    if (this.phase !== 'play') return null;
    const d = (o) => Math.hypot(o.x - p.x, o.z - p.z);
    if (p.status === 'active') {
      for (const b of this.bodies) if (d(b) < 2.6) return { kind: 'report', body: b };
      if (this.alarm.on && d(PANEL) < 2.0) return { kind: 'fix' };
    }
    if (p.status === 'active') {
      for (const pt of this.playerTasks) {
        if (pt.done) continue;
        const t = TASKS.find((x) => x.id === pt.id);
        if (d(t) < 1.7) return { kind: 'task', task: t };
      }
      if (d(BELL) < 2.9) return { kind: 'bell', ready: this.bellCooldown <= 0 && !this.escape };
    }
    return null;
  }
  completePlayerTask(id) {
    const pt = this.playerTasks.find((t) => t.id === id);
    if (!pt || pt.done || this.phase !== 'play') return false;
    pt.done = true;
    this.stats.tasks++;
    this.addMeter(PLAYER_TASK_POINTS);
    this.emit('task', { who: 0, x: this.player.x, z: this.player.z, mine: true });
    if (this.playerTasks.every((t) => t.done)) this.emit('allTasks');
    return true;
  }
  fixAlarm() {
    if (!this.alarm.on) return false;
    this.alarm.on = false;
    this.emit('fixed', { who: 0 });
    return true;
  }
  ringBell() {
    if (this.bellCooldown > 0 || this.phase !== 'play' || this.escape) return false;
    this.callMeeting('bell', 0, null);
    return true;
  }
  report(body) { if (this.phase === 'play') this.callMeeting('body', 0, body); }

  // ---------------- Meetings ----------------
  callMeeting(reason, caller, body) {
    this.phase = 'meeting';
    this.stats.meetings++;
    for (const c of this.chars) { c.path = null; c.goal = null; c.working = false; c.moving = false; }
    this.meeting = this.buildMeeting(reason, caller, body);
    this.emit('meeting', { reason });
  }

  buildMeeting(reason, caller, body) {
    const ls = this.lastSabotage && this.t - this.lastSabotage.t < 100 ? this.lastSabotage : null;
    const t0 = ls ? ls.t : this.t;
    const evRoom = ls ? ls.room : -9;
    const lines = [];
    const name = (i) => (i === 0 ? 'You' : this.chars[i].name);
    if (reason === 'body') {
      const v = this.chars[body.id];
      lines.push({ who: caller, text: `I found ${v.name} stuck in a bubble in the ${roomName(roomIndexAt(body.x, body.z))}!` });
    } else {
      lines.push({ who: 0, text: 'I rang the Huddle Bell! Let\'s talk.' });
    }
    if (ls && reason !== 'body') {
      const what = { alarm: 'Someone set off the alarm', swipe: 'Someone swiped loot from the van', bubble: 'Someone got bubbled' }[ls.type];
      lines.push({ who: -1, text: `${what} in the ${roomName(ls.room)}.` });
    }
    const voters = this.chars.filter((c) => !c.isPlayer && c.status === 'active');
    const claims = {};
    for (const c of voters) {
      let room = this.roomAt(c.id, t0);
      if (c.mole) room = this.moleClaim(c, t0, evRoom);
      claims[c.id] = room;
    }
    for (const c of voters) {
      if (claims[c.id] === -3) continue;
      lines.push({ who: c.id, text: claims[c.id] === -1 ? 'I was in the Hallway.' : `I was in the ${roomName(claims[c.id])}.`, claim: claims[c.id] });
    }
    const clues = { contra: {}, near: {}, vouch: {} };
    // contradictions: a truthful crewmate was in the claimed room and the claimer was not
    for (const c of voters) {
      if (c.mole) continue;
      const mine = this.roomAt(c.id, t0);
      for (const x of voters) {
        if (x === c || claims[x.id] !== mine || mine === -3) continue;
        if (this.roomAt(x.id, t0) !== mine) {
          lines.push({ who: c.id, text: `Wait! I was in the ${roomName(mine)} and ${x.name} wasn't there!` });
          clues.contra[x.id] = (clues.contra[x.id] || 0) + 1;
        }
      }
    }
    // sightings near the trouble, just before it
    if (ls) {
      const said = new Set();
      for (const s of this.sightLog) {
        if (s.t < t0 - 10 || s.t > t0 + 1 || s.room !== evRoom) continue;
        const o = this.chars[s.obs];
        if (o.status !== 'active' || o.mole) continue;
        if (s.other === s.obs || this.chars[s.other].status === 'bubbled' && s.other === (ls.victim ?? -1)) continue;
        const key = s.obs + ':' + s.other;
        if (said.has(key)) continue;
        said.add(key);
        lines.push({ who: s.obs, text: `I saw ${name(s.other)} near the ${roomName(evRoom)} right before.` });
        clues.near[s.other] = (clues.near[s.other] || 0) + 1;
      }
    }
    // vouching: saw someone finish a real task
    for (const c of voters) {
      if (c.mole) continue;
      for (const x of voters) {
        if (x === c || this.t - this.vouchT[c.id * N + x.id] > 70) continue;
        lines.push({ who: c.id, text: `${x.name} is clean. I saw them finish a task!` });
        clues.vouch[x.id] = (clues.vouch[x.id] || 0) + 1;
      }
    }
    // the Mole sometimes points at someone
    const m = this.mole;
    if (m.status === 'active' && this.r() < (this.easy ? 0.5 : 0.7)) {
      const crew = voters.filter((c) => !c.mole);
      if (crew.length) {
        const y = crew[Math.floor(this.r() * crew.length)];
        lines.push({ who: m.id, text: `${y.name} has been acting kinda sneaky...`, accuse: y.id });
      }
    }
    const roomText = ls ? roomName(evRoom) : null;
    return { reason, caller, body, lines, claims, clues, roomText, victim: body ? body.id : -1 };
  }

  moleClaim(m, t0, evRoom) {
    const actual = this.roomAt(m.id, t0);
    const rooms = [-1, ...ROOMS.map((_, i) => i)].filter((r) => r !== actual && r !== evRoom);
    if (this.easy) return rooms[Math.floor(this.r() * rooms.length)];
    // a smarter Mole picks a room no crewmate was in
    const occupied = new Set(this.chars.filter((c) => !c.mole && c.status === 'active' && !c.isPlayer).map((c) => this.roomAt(c.id, t0)));
    const empty = rooms.filter((r) => !occupied.has(r));
    const pool = empty.length && this.r() < 0.8 ? empty : rooms;
    return pool[Math.floor(this.r() * pool.length)];
  }

  suspicion(id) {
    const cl = this.meeting.clues;
    return (cl.contra[id] || 0) * 4 + (cl.near[id] || 0) * 1 - (cl.vouch[id] || 0) * 3;
  }

  // Everyone votes. playerChoice: a character id, or -1 to skip.
  vote(playerChoice) {
    if (this.phase !== 'meeting') return null;
    const votes = new Array(N).fill(0);
    const who = {};
    let skip = 0;
    const cast = (from, to) => { who[from] = to; if (to < 0) skip++; else votes[to]++; };
    if (this.player.status !== 'home') cast(0, this.player.status === 'active' || this.player.status === 'bubbled' ? playerChoice : -1);
    const candidates = this.chars.filter((c) => c.status === 'active' || (c.isPlayer && c.status === 'bubbled'));
    for (const c of this.chars) {
      if (c.isPlayer || c.status !== 'active') continue;
      const others = candidates.filter((x) => x !== c && !x.isPlayer);
      let best = -1, bs = -99;
      for (const x of others) { const s = this.suspicion(x.id); if (s > bs) { bs = s; best = x.id; } }
      if (c.mole) {
        const crew = others.filter((x) => !x.mole);
        if (playerChoice > 0 && playerChoice !== c.id && this.r() < 0.6) cast(c.id, playerChoice);
        else if (crew.length && this.r() < 0.5) cast(c.id, crew[Math.floor(this.r() * crew.length)].id);
        else cast(c.id, -1);
        continue;
      }
      if (bs >= 3) cast(c.id, best);
      else if (playerChoice > 0 && playerChoice !== c.id && this.t - this.vouchT[c.id * N + playerChoice] > 70 && this.suspicion(playerChoice) > -3 && this.r() < (this.easy ? 0.85 : 0.65)) cast(c.id, playerChoice);
      else cast(c.id, -1);
    }
    let top = -1, tc = 0, tie = false;
    votes.forEach((v, i) => { if (v > tc) { tc = v; top = i; tie = false; } else if (v === tc && v > 0) tie = true; });
    const ejected = top >= 0 && !tie && tc > skip ? top : -1;
    const wasMole = ejected >= 0 && this.chars[ejected].mole;
    if (ejected >= 0) {
      this.chars[ejected].status = 'home';
      if (!wasMole) this.stats.wrongVotes++;
    }
    const out = { votes, skip, who, ejected, wasMole };
    this.lastVote = out;
    return out;
  }

  // Call after the vote result has been shown.
  endMeeting() {
    if (this.phase !== 'meeting') return;
    for (const b of this.bodies) this.chars[b.id].status = 'home';
    this.bodies = [];
    this.meeting = null;
    if (this.lastVote && this.lastVote.wasMole) { this.end(true, 'caught'); return; }
    this.phase = 'play';
    this.alarm = { on: false, left: 0, fixer: -1, fixDelay: 0 };
    let i = 0;
    for (const c of this.chars) {
      if (c.status === 'bubbled' && c.isPlayer) { c.status = 'active'; this.playerBubbleT = 0; }
      if (c.status !== 'active') continue;
      const s = SPAWNS[i++ % SPAWNS.length];
      c.x = s.x; c.z = s.z; c.path = null; c.goal = null; c.timer = 0.5 + this.r() * 1.5; c.moving = false;
      c.heading = Math.atan2(BELL.x - s.x, BELL.z - s.z);
      c.trailUntil = 0;
    }
    this.footprints = [];
    this.lastSabotage = null;
    this.moleCd = this.easy ? 34 : 22;
    this.bellCooldown = 30;
    for (const g of this.guards) { g.state = 'return'; g.path = null; g.cool = 2; }
    this.checkOutnumbered();
  }

  checkOutnumbered() {
    if (this.phase === 'over') return;
    const crew = this.chars.filter((c) => !c.mole && (c.status === 'active' || (c.isPlayer && c.status === 'bubbled')));
    if (this.mole.status === 'active' && crew.length <= 2) this.end(false, 'outnumbered');
  }

  end(crewWins, kind) {
    if (this.phase === 'over') return;
    this.phase = 'over';
    this.result = { crewWins, kind, mole: this.moleId, moleName: this.mole.name, time: this.t, stats: { ...this.stats }, meter: this.meter };
    this.emit('over', this.result);
  }

  takeEvents() { const e = this.events; this.events = []; return e; }
}
