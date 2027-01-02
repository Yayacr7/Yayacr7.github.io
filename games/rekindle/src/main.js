// Rekindle: the game. Story steps, scenes, play, the Hunter, and the loop that draws it all.
import { BOUNCE } from './skin.js';
import * as T from 'three/webgpu';
import { memoryAt } from './surface.js';
import { float, mix, positionWorld, vec3 } from 'three/tsl';
import { Story as Ink } from 'inkjs';
import story from '../story/story.json';
import radio from '../story/tale.json';
import { Stage, LOOK } from './stage.js';
import { dress } from './dress.js';
import { below, drawnBy, isBlack, lighter, memory as device, tierFor, troubleScreen } from './guard.js';
import { SHADOW_LAYER } from './world.js';
import { Nav } from './nav.js';
import { unzip } from './load.js';
import { Person } from './people.js';
import { Player } from './player.js';
import { Hunter } from './hunter.js';
import { Crowd } from './crowd.js';
import { Rescue } from './rescue.js';
import { Cutscene } from './cutscene.js';
import { Input } from './input.js';
import { Audio } from './audio.js';
import more from '../story/extra.json';
import { Art } from './art.js';
import { Fx } from './fx.js';
import { Power } from './power.js';
import { UI, $, show } from './ui.js';
import { FIGHT, Look, Step } from './rules.js';

const SAVE = 'rekindle.save', SET = 'rekindle.settings', q = new URLSearchParams(location.search);
const store = { get(k, d) { try { return { ...d, ...JSON.parse(localStorage.getItem(k) ?? '{}') }; } catch { return { ...d }; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private window: play on without saving */ } } };
const TALK = { m2_street: 'street', m2_restore: 'ladder', m3_hide: 'watched', m3_lobby: 'switchboard', m4_office: 'kid', m4_restore: 'wren', m4_escape: 'after' };
/** What the story remembers. heat is how exposed he is, 0 to 100. */
const MIND = { trust: 0, open: 0, ashamed: 0, lied: 0, told: 0, heat: 20, saved: 0, nadia: 0, ladder_lit: 0, stayed_dark: 0 };
const SUIT = story.steps.findIndex((s) => s.scene === 'N2'), touchy = matchMedia('(pointer: coarse)').matches;

const tv = new T.Vector3(), ZERO = new T.Vector3();
class Game {
  constructor() {
    this.set = store.get(SET, { quality: 'auto', volume: .8, sens: 1, style: 1, calm: matchMedia('(prefers-reduced-motion: reduce)').matches, flashes: false }); this.save = store.get(SAVE, { step: 0, open: 0, trust: 0, best: 0, done: false, list: 0 });
    // Three scenes were added to the running order: saves from before that are moved to the same place in the new one.
    if (this.save.list !== 2) { const kept = story.steps.map((_, i) => i).filter((i) => !['N1', 'N2', 'N3'].includes(story.steps[i].scene)); for (const k of ['step', 'best']) this.save[k] = kept[Math.min(this.save[k] ?? 0, kept.length - 1)]; this.save.list = 2; }
    this.story = story; this.mode = 'load'; this.time = 0; this.people = {}; this.words = []; this.scene = null; this.i = 0; this.look = new Look(); this.rand = Math.random; this.audio = new Audio(); this.audio.volume = this.set.volume; this.barkAt = {}; this.slow = 0; this.stop = 0; this.cover = 0; this.surgeCount = 0; this.fps = [];
  }
  get heat() { return this.ink?.heat ?? 20; }
  warm(by) { this.ink.heat = Math.max(this.ink.nadia === 2 ? 25 : 0, Math.min(100, this.ink.heat + by)); }
  get calm() { return this.set.calm || this.set.flashes; }
  person(who) { return this.people[who] ??= Object.assign(new Person(who, this.stage.scene, who.length + who.charCodeAt(1) % 5), {}); }
  /** Micah's clothes: his own until he digs out the old suit (scene N2), the suit from then on. */
  wear(plain) { this.plain = plain; const P = this.player, b = this.person(plain ? 'MICAHC' : 'MICAH'); if (P && P.body !== b) { const a = P.body; b.visible = a.visible; a.visible = false; b.position.copy(a.position); b.yaw = a.yaw; P.body = b; } }
  /** A scene nobody speaks in has no sound file to fetch. */
  voices(id) { if (story.scenes.find((s) => s.id === id)?.lines.length) this.audio.pack(id); }
  nameOf(w) { return story.characters.find((c) => c.id === w)?.name ?? w; }
  colorOf(w) { return story.characters.find((c) => c.id === w)?.color ?? '#fff'; }
  async open() { dress();
    const back = this.back = device.back(); let want = back.quality ?? q.get('q') ?? this.set.quality; this.auto = want === 'auto'; if (this.auto) want = lighter(tierFor(drawnBy(), touchy), device.most); this.tier = want;
    const nav = fetch('assets/nav.bin').then((r) => r.arrayBuffer()); this.stage = await Stage.open($('view'), { onLost: () => this.trouble('lost'), quality: want, tablet: touchy && Math.min(screen.width, screen.height) >= 700, forceWebGL: !q.has('webgpu'), onLoad: (k) => { document.querySelector('#load .t i').style.width = k * 92 + '%'; } }); this.nav = Nav.load((await unzip(new Uint8Array(await nav))).buffer);
    this.input = new Input($('view')); this.input.touch($('pad')); this.input.sens = this.set.sens; if (touchy) this.input.mode = 'touch';
    this.art = new Art($('art')); this.fx = new Fx(this.stage.scene, this.stage.quality); this.power = new Power(this.stage.scene, this.stage.quality); this.blinds(); this.player = new Player(this); this.hunter = new Hunter(this); this.crowd = new Crowd(this, want === 'safe' ? 5 : want === 'low' ? 8 : 16); this.ui = new UI(this); this.ink = Object.fromEntries(Object.entries(MIND).map(([k, d]) => [k, this.save[k] ?? d])); this.audio.pack('play');
    await document.fonts?.load('40px Anton').catch(() => {}); const size = () => this.stage.resize(innerWidth, innerHeight, devicePixelRatio); size(); addEventListener('resize', size); document.addEventListener('visibilitychange', () => { this.last = performance.now(); this.fps.length = 0; if (document.hidden && this.mode === 'play') this.pause(); });
    $('skip').onpointerdown = () => { this.ui.holding = true; }; addEventListener('pointerup', () => { this.ui.holding = false; });
    this.titleShot(); for (let i = 0; i < 2; i++) this.stage.frame(.016, this.focus()); if (this.broken) return; if (!q.has('test') && this.auto && await this.tooHeavy()) return;
    this.last = performance.now(); if (!q.has('test')) this.stage.renderer.setAnimationLoop((t) => this.frame(t)); $('load').hidden = true; this.menu(); if (back.at) this.pickUp(back);
  }
  // ---- when the graphics give up (guard.js)
  /** Before the menu opens: how long does one picture really take? A computer that needs half a second for it gets lighter graphics now, not a crash later. */
  async tooHeavy() {
    if (this.tier === 'safe' || !this.stage.gl) return false; const raf = () => new Promise((r) => requestAnimationFrame(r)); let t = 1e9; for (let i = 0; i < 2 && !this.broken; i++) { await raf(); const a = performance.now(); this.stage.frame(.016, this.focus()); isBlack(this.stage.gl); /* waits for the picture */ t = Math.min(t, performance.now() - a); } if (this.broken) return true; if (t < 350) return false;
    $('loadText').textContent = 'This computer needs lighter graphics. Starting again…'; device.limit(t > 900 ? 'safe' : below(this.tier)); device.leave({ ...this.back, quality: q.has('q') ? device.most : undefined }); location.reload(); return true;
  }
  /** Where he is, so that a restart can put him back. */
  spot() { if (this.mode === 'title' || this.mode === 'load' || !this.player) return {}; const p = this.player; return this.freeRun ? { at: 'free', p: p.p.toArray(), yaw: p.yaw } : this.step ? { at: 'story', i: this.i } : {}; }
  pickUp(b) {
    try { if (b.at === 'free') { this.free(); if (b.p?.every(Number.isFinite)) this.player.reset(new T.Vector3(...b.p), b.yaw ?? 0); } else if (story.steps[b.i]) { Object.assign(this.ink, Object.fromEntries(Object.keys(MIND).map((k) => [k, this.save[k] ?? MIND[k]]))); this.begin(b.i); } else return; } catch (e) { console.error(e); this.menu(); return; }
    if (!q.has('test')) this.stage.frame(.016, this.focus()); this.pause(); $('sheet').querySelector('h2').textContent = 'Right where you were';
  }
  restart(tier) { device.leave({ ...this.kept, quality: tier }); location.reload(); }
  /** The picture is gone. Everything stops, so nothing goes on unseen, and the player is told what happened and what can be done. */
  trouble(how) {
    if (this.broken) return; this.broken = how; this.kept = { ...(this.back?.at && this.mode === 'load' ? this.back : this.spot()) }; try { this.stage?.renderer.setAnimationLoop(null); } catch { /* it may be half gone */ }
    this.mode = 'broken'; if (this.input) { this.input.active = false; this.input.end(); this.input.unlock(); } this.audio.hush?.(); this.audio.c?.suspend?.(); for (const id of ['hud', 'title', 'pause', 'load', 'pick', 'skip']) $(id).hidden = true; $('say').replaceChildren(); $('pad').style.display = 'none'; $('bars').classList.remove('on');
    const tier = this.tier ?? 'medium'; if (how !== 'start') device.limit('safe'); troubleScreen(how, tier, { safe: () => { if (this.set.quality !== 'auto') { this.set.quality = 'safe'; store.set(SET, this.set); } device.limit('safe'); this.restart('safe'); }, same: () => { device.forget(); this.restart(tier); } });
  }
  /** Every few seconds: is there a picture at all? Two looks in a row, because a cut may be black for a moment. */
  watch(now) {
    if (this.stage.gl && (this.looked ?? 0) < now) { const quiet = this.mode === 'play' && !this.scene || this.mode === 'title'; if (!quiet || this.cover > 0 || LOOK.fade.value > .5) return; const dark = isBlack(this.stage.gl); this.dark = dark ? (this.dark ?? 0) + 1 : 0; this.looked = now + (dark ? 400 : (this.looks = (this.looks ?? 0) + 1) < 5 ? 2500 : 20000); if (this.dark > 1) this.trouble('black'); }
  }
  /** It runs, but badly: say so once, and offer the lighter picture. */
  offer(s) {
    if (device.asked || this.mode !== 'play') return; device.ask(); const to = s > .3 ? 'safe' : below(this.tier), NAME = { safe: 'Safe', low: 'Low', medium: 'Medium' }[to]; this.pause();
    this.sheet('This is running slowly', (d, add) => { const p = document.createElement('p'); p.textContent = `This computer draws about ${Math.max(1, Math.round(1 / s))} pictures a second with these graphics. ${NAME} graphics need much less, and you carry on from here.`; d.append(p); add(`Switch to ${NAME} graphics`, () => { device.limit(to); if (this.set.quality !== 'auto') { this.set.quality = to; store.set(SET, this.set); } this.kept = this.spot(); this.restart(to); }, true); add('Keep these graphics', () => this.resume()); });
  }
  /** Slatted blinds in Micah's three front windows, so the low sun falls through them in bars. */
  blinds() {
    const g = new T.BoxGeometry(1.12, .006, .052), m = new T.MeshStandardNodeMaterial({ roughness: .62 }), k = memoryAt(positionWorld).x; m.colorNode = mix(vec3(.10, .11, .13), vec3(.62, .50, .36), k); m.aoNode = mix(float(.25), float(.6), k); const list = []; for (const x of [-35.2, -32.6, -30]) for (let y = 7.72; y < 9.4; y += .062) list.push([x, y]);
    const o = new T.InstancedMesh(g, m, list.length), M = new T.Matrix4(), r = new T.Matrix4().makeRotationX(.42); list.forEach(([x, y], i) => o.setMatrixAt(i, M.makeTranslation(x, y, -15.27).multiply(r))); o.castShadow = o.receiveShadow = true; o.layers.enable(SHADOW_LAYER); this.stage.scene.add(o);
  }
  night() { const id = this.step?.d.id ?? ''; return id.startsWith('m0') || id.startsWith('m1') ? .34 : id.startsWith('m2') ? .2 : 0; }
  place(id) { const p = this.stage.info.places[id]; return new T.Vector3(p[0], p[2], -p[1]); }
  target() { if (this.rescue && !this.rescue.done) return this.rescue.at; const d = this.step?.d; if (d?.type === 'goto') return this.place(d.place); return null; }
  focus() { return this.scene ? this.scene.focusPoint ?? this.stage.camera.position : this.mode === 'title' ? this.shotAt : this.player.p; }

  // ---- menus
  titleShot() { this.stage.memory.reset(); this.stage.memory.all = 1; this.stage.setDusk(1); this.shotAt = new T.Vector3(-20, 0, 4); this.wear(false); const m = this.person('MICAH'); m.visible = true; m.position.set(-33.2, this.stage.world.floor(new T.Vector3(-33.2, 18.2, -15.9)) ?? 17, -15.9); this.titleY = m.position.y; }
  /** Nothing of the last scene or talk may still be said, heard or shown. */
  quiet() { const u = this.ui; this.queue = []; this.words = []; this.burst = null; this.cover = 0; this.talking = false; this.talkTo = null; this.newSurge = false; this.slow = this.stop = 0; this.rescue?.end(); this.rescue = null; this.art.panels = []; this.audio.hush(); u.now = null; u.choice = null; u.subtitle('', ''); $('pick').hidden = true; $('hint').hidden = true; u.hintEnds = 0; LOOK.blur.value = LOOK.freeze.value = 0; }
  menu() { this.quiet(); this.hunter.on(false); this.step = null; this.freeRun = false; this.stage.soften = null; this.stage.world.torch = null; this.stage.world.rimRgb.value.setScalar(0);
    this.mode = 'title'; this.scene = null; this.input.active = false; this.input.unlock(); this.crowd.show(true); for (const p of Object.values(this.people)) p.visible = p.who === 'MICAH'; this.titleShot(); show($('title'), true); show($('pause'), false); const nav = $('menu'); nav.replaceChildren(); const add = (t, fn, small, main) => { const b = document.createElement('button'); b.className = 'go' + (main ? ' main' : ''); b.textContent = t; if (small) { const s = document.createElement('small'); s.textContent = small; b.append(s); } b.onclick = () => { this.audio.start(); this.audio.play('ui'); fn(); }; nav.append(b); return b; };
    const s = this.save, cur = story.steps[s.step]; if (s.step > 0 && !s.done) add('Continue', () => this.begin(s.step), this.chapter(s.step), true); add(s.step > 0 || s.done ? 'New story' : 'Start the story', () => { this.ink = { ...MIND }; Object.assign(this.save, this.ink); this.begin(0); }, null, !(s.step > 0 && !s.done)); if (s.best > 0) add('Chapters', () => this.chapters()); add('Free run', () => this.free(), 'The whole block, no story. Crane comes if you are loud.'); add('Settings', () => this.settings(() => { show($('title'), true); show($('pause'), false); })); nav.firstChild.focus({ preventScroll: true });
  }
  chapter(i) { for (let k = i; k >= 0; k--) if (story.steps[k].type === 'cutscene') return story.scenes.find((s) => s.id === story.steps[k].scene).title; return ''; }
  sheet(title, build) { const d = $('sheet'); d.replaceChildren(); const h = document.createElement('h2'); h.textContent = title; d.append(h); show($('title'), false); show($('pause'), true); const add = (t, fn, main) => { const b = document.createElement('button'); b.className = 'go' + (main ? ' main' : ''); b.textContent = t; b.onclick = () => { this.audio.play('ui'); fn(); }; d.append(b); return b; }; build(d, add); d.querySelector('button,input,select')?.focus({ preventScroll: true }); }
  chapters() { this.sheet('Chapters', (d, add) => { story.steps.forEach((s, i) => { if (s.type === 'cutscene' && i <= this.save.best) add(story.scenes.find((x) => x.id === s.scene).title, () => this.begin(i)); }); add('Back', () => this.menu()); }); }
  settings(back) {
    this.sheet('Settings', (d, add) => {
      const row = (t, el, on) => { const l = document.createElement('label'); l.append(t, el); d.append(l); el.oninput = () => { on(el.type === 'checkbox' ? el.checked : el.type === 'range' ? +el.value : el.value); store.set(SET, this.set); }; }, range = (v, a, b) => Object.assign(document.createElement('input'), { type: 'range', min: a, max: b, step: .05, value: v }), tick = (v) => Object.assign(document.createElement('input'), { type: 'checkbox', checked: v });
      const s = document.createElement('select'); for (const [v, t] of [['auto', 'Auto'], ['safe', 'Safe (slow computers)'], ['low', 'Low'], ['medium', 'Medium'], ['high', 'High']]) s.append(new Option(t, v)); s.value = this.set.quality; s.options[0].text = this.auto ? `Auto (${{ safe: 'Safe', low: 'Low', medium: 'Medium' }[this.tier]} here)` : 'Auto'; row('Graphics (reloads)', s, (v) => { device.forget(); this.set.quality = v; store.set(SET, this.set); location.reload(); }); row('Sound', range(this.set.volume, 0, 1), (v) => { this.set.volume = v; this.audio.setVolume(v); }); row('Look speed', range(this.set.sens, .3, 2.5), (v) => { this.set.sens = this.input.sens = v; }); row('Drawn style', range(this.set.style, 0, 1), (v) => { this.set.style = v; }); row('Calm camera', tick(this.set.calm), (v) => { this.set.calm = v; }); row('Reduce flashes', tick(this.set.flashes), (v) => { this.set.flashes = v; }); add('Back', back, true);
    });
  }
  pause() { if (this.mode !== 'play') return; this.mode = 'pause'; this.input.active = false; this.input.unlock(); this.audio.c?.suspend?.(); this.sheet('Paused', (d, add) => { add('Resume', () => this.resume(), true); if (!this.scene && this.step) add('Restart from here', () => { this.resume(); this.begin(this.i); }); add('Controls', () => this.controls()); add('Settings', () => this.settings(() => { this.mode = 'play'; this.pause(); })); add('Main menu', () => { this.audio.c?.resume?.(); this.scene?.end(); this.menu(); }); }); }
  controls() { this.sheet('Controls', (d, add) => { const t = document.createElement('table'); for (const [a, b] of [['Move', 'WASD, left stick, left thumb'], ['Look', 'Mouse, right stick, right thumb'], ['Sprint', 'Shift, right trigger'], ['Leap (hold for higher)', 'Space, A'], ['Run up or along a wall', 'Jump at it and keep pushing'], ['Dash in the air, dodge on the ground', 'E, left bumper'], ['Surge', 'F, right bumper'], ['Hit', 'Left mouse, J, X'], ['Crouch and hide', 'C, B'], ['Dive in the air, roll on landing', 'C, B'], ['Fly', 'Press leap again high in the air, then steer with the camera'], ['Take off', 'Surge while you hold leap'], ['In flight: up, down', 'Hold leap, hold crouch'], ['Hit back after a close dodge', 'Your next hit is worth double'], ['Answer on the radio', '1 or 2, d-pad'], ['Pause', 'Esc, P, Start']]) { const r = t.insertRow(); r.insertCell().textContent = a; r.insertCell().textContent = b; } d.append(t); add('Back', () => { this.mode = 'play'; this.pause(); }, true); }); }
  resume() { this.audio.c?.resume?.(); show($('pause'), false); this.mode = 'play'; this.input.active = true; this.last = performance.now(); if (this.input.mode === 'keys' && !this.scene) this.input.lock(); }

  // ---- story
  fresh() {
    this.audio.start(); this.audio.c?.resume?.(); show($('title'), false); show($('pause'), false); this.mode = 'play'; this.input.active = true; this.input.end(); this.freeRun = false; this.scene = null; this.quiet(); this.crowd.reset(); this.stage.world.solid.reset(); this.stage.memory.reset(); this.hunter.on(false); this.hunter.paused = false; for (const p of Object.values(this.people)) p.visible = false; this.stage.cut = true;
  }
  begin(i) {
    if (typeof i === 'string') i = story.steps.findIndex((s) => s.id === i);
    this.fresh(); const m = this.stage.memory;
    // Put the block back the way it was at this point of the story.
    const steps = story.steps, share = Math.max(0, ...steps.slice(0, i).filter((s) => s.type === 'restore').map((s) => s.share)); if (share) { for (let k = 0; m.share < share && k < 30; k++) { m.surge([-34 + (k * 23) % 72, 1, (k % 2 ? 5 : -5)], true); m.advance(3, false); } m.pulse = null; } if (i > 4) { m.rooms.rooms.forEach((r) => { if (/posy/i.test(r.id)) { r.awake = true; r.r = 99; } }); }
    const past = steps.slice(0, i), hunt = past.some((s) => s.arrive) && !past.some((s) => s.ends_hunt); if (hunt) { m.alert.level = 50; this.hunter.on(true, new T.Vector3(18, 0, 11.5)); }
    const spot = [...past].reverse().find((s) => s.type === 'goto')?.place ?? 'start'; this.player.reset(this.place(spot), 0); this.lastPlace = spot; this.go(i);
  }
  go(i) {
    this.i = i; const d = story.steps[i]; if (!d) { this.credits(); return; } this.wear(i <= SUIT); this.step = new Step(d); if (!this.freeRun) { this.save.step = i; this.save.best = Math.max(this.save.best, i); this.save.done = false; store.set(SAVE, this.save); }
    this.stage.setDusk(this.night()); if (d.restore_all) this.stage.memory.all = 1; if (d.type === 'cutscene') { this.startScene(d); return; }
    this.crowd.show(true); this.check = { p: this.player.p.clone(), yaw: this.player.yaw }; if (d.bark) { const [, w, t] = d.bark.match(/^(?:(\w+): )?(.*)$/); const W = w ? w.toUpperCase() : 'MICAH'; if (!(W === 'NADIA' && this.ink.nadia === 1)) this.ui.say(W, t, this.ui.length(W, t) + .8, null, { radio: W === 'NADIA' }); }
    const key = this.input.mode === 'touch', H = { m1_down: key ? 'Left thumb moves, right thumb looks' : '<kbd>W A S D</kbd> move, mouse looks, <kbd>Shift</kbd> runs', m2_street: key ? 'Hold <b>Leap</b>, then let go. In the air, tap <b>Dash</b>' : 'Hold <kbd>Space</kbd> and let go to leap. <kbd>E</kbd> dashes in the air', m2_surge: key ? 'Tap <b>Surge</b>' : '<kbd>F</kbd> surge', m2_restore: key ? 'Each surge wakes the street, and tells him where you are. High up, tap <b>Leap</b> again to fly' : 'Each surge wakes the street, and tells him where you are. High up, press <kbd>Space</kbd> again to fly', m3_hide: key ? 'Tap <b>Hide</b> behind something, out of the light' : '<kbd>C</kbd> crouch behind the cart, a car or a desk', m4_escape: 'Jump at a wall and keep pushing to run up it', m4_restore: key ? 'If he reaches you: <b>Hit</b> and <b>Dash</b>' : 'If he reaches you: click to hit, <kbd>E</kbd> to dodge' }[d.id]; if (H) this.ui.hint(H, 9);
    this.talking = !!TALK[d.id]; const film = story.steps.slice(i).find((x) => x.type === 'cutscene'); if (film) this.voices(film.scene);
    if (TALK[d.id]) this.talkAt = this.time + (d.bark ? 6.5 : 1.5); this.talkTo = TALK[d.id];
  }
  startScene(d) {
    const sc = story.scenes.find((s) => s.id === d.scene), m = this.stage.memory; this.hunter.paused = true; this.crowd.show(!/flat|office|lobby/.test(sc.set)); this.player.body.visible = false; for (const p of Object.values(this.people)) { p.visible = false; } this.ui.choice = null; $('pick').hidden = true; this.words = []; if (d.scene === 'S1') m.all = 1; this.wasRoom = this.player.p.clone(); this.stage.world.torch = null; this.rescueOver(); this.scene = new Cutscene(this, { ...sc, lines: sc.lines.map((l) => this.told(l)) }); this.voices(sc.id); this.scene.start(); this.stage.cut = true;
  }
  skip() { if (this.scene) { this.scene.t = this.scene.sc.duration; this.cover = 1; } }
  sceneDone() {
    const d = this.step.d, sc = this.scene.sc, c = this.scene, m = this.stage.memory; for (const e of sc.events) if (!c.fired.has(e) && e.type === 'surge' && c.cast.MICAH) { const p = c.cast.MICAH.position; this.surgeAt([p.x, p.y + 1, p.z], true); } if (d.scene === 'S1') m.all = 0; if (d.scene === 'S0') m.all = 0;
    const me = c.cast.MICAH; this.scene = null; LOOK.blur.value = 0; for (const p of Object.values(c.cast)) p.visible = false; this.hunter.paused = false; this.stage.camera.fov = 58;
    if (sc.events.some((e) => e.type === 'wear')) this.wear(false); if (d.stay) this.player.reset(this.wasRoom, this.player.yaw); else if (me) { const s = this.nav.at(me.position.x, me.position.y, me.position.z, 5); this.player.reset(s ? new T.Vector3(...s.p) : me.position, me.yaw); } else this.player.reset(this.wasRoom, this.player.yaw); this.player.body.visible = true; this.stage.cut = true;
    if (d.arrive) { const cr = c.cast.CRANE, s = cr && this.nav.at(cr.position.x, cr.position.y, cr.position.z, 5), h = s ? new T.Vector3(...s.p) : this.place('avenue'); this.hunter.on(true, h, d.id === 'm4_pall'); m.alert.level = Math.max(m.alert.level, 50); if (h.distanceTo(this.player.p) < 7) { this.hunter.fight.go('recover'); this.hunter.fight.t = -1.6; } } if (d.ends_hunt) this.hunter.on(false);
    this.go(this.i + 1);
  }
  /** The ink story with everything he has done so far written into it. */
  tale(knot) { const s = new Ink(radio); for (const k in MIND) s.variablesState[k] = Math.round(this.ink[k] ?? MIND[k]); s.ChoosePathString(knot); return s; }
  keep(s) { for (const k in MIND) this.ink[k] = s.variablesState[k]; this.ink.heat = Math.max(0, Math.min(100, this.ink.heat)); Object.assign(this.save, this.ink); if (!this.freeRun) store.set(SAVE, this.save); }
  /** A line of a scene, or the one that takes its place because of what he did. */
  told(l) { try { if (!(l.id in radio.root.at(-1))) return l; const s = this.tale(l.id); while (s.canContinue) { const t = s.Continue().trim(), [, w, x] = t.match(/^([A-Z]+): (.*)$/) ?? []; if (w) return { ...l, who: w, text: x }; } } catch (e) { console.warn(e); } return l; }
  talk(knot) {
    const s = this.tale(knot), free = () => { this.talking = false; }, who = (w) => ({ radio: w === 'NADIA', gain: w === 'NADIA' ? .95 : 1 });
    const run = () => { const L = []; let call = null; while (s.canContinue) { const t = s.Continue().trim(); for (const g of s.currentTags ?? []) if (g.startsWith('rescue')) call = g.split(' ')[1]; if (t) L.push(t); } this.keep(s); if (call) this.rescueNow(call); let at = 0; for (const t of L) { const [, w, x] = t.match(/^(\w+): (.*)$/) ?? [, 'NADIA', t], secs = this.ui.length(w, x) + .35; this.later(at, () => this.ui.say(w, x, secs, null, who(w)), true); at += secs; }
      if (s.currentChoices.length) this.later(Math.max(1, at - .5), () => { if (this.scene) return; this.ui.now && (this.ui.now.until = this.time + 7.2); this.ui.choose(s.currentChoices.filter((c) => c.text !== '...').map((c) => c.text), 7, (i) => { s.ChooseChoiceIndex(i < 0 ? s.currentChoices.length - 1 : i); if (this.ui.now) this.ui.now.until = 0; run(); }); }, true); else this.later(at, free, true); }; run();
  }
  rescueNow(kind) { this.rescue?.end(); this.rescue = new Rescue(this, kind); }
  /** Lines after a rescue, saved or not. */
  after(kind, how) { const s = this.tale(`${how}_${kind}`); let at = .8; while (s.canContinue) { const [, w, x] = s.Continue().trim().match(/^(\w+): (.*)$/) ?? []; if (!w || w === 'NADIA' && this.ink.nadia === 1) continue; const secs = this.ui.length(w, x) + .3; this.later(at, () => this.ui.say(w, x, secs, null, { radio: w === 'NADIA' }), true); at += secs; } this.keep(s); }
  /** A scene is starting: someone he left waiting was helped by somebody else. */
  rescueOver() { const r = this.rescue; if (!r) return; if (!r.done) { const s = this.tale(`missed_${r.kind}`); while (s.canContinue) s.Continue(); this.keep(s); } r.end(); this.rescue = null; }
  later(s, fn, keep) { (this.queue ??= []).push({ t: this.time + s, fn, i: this.i, keep }); }
  credits() { this.save.done = true; this.save.step = 0; store.set(SAVE, this.save); const o = this.ink.open; this.sheet('Good morning', (d, add) => { const N = this.ink.saved; for (const t of [N === 2 ? 'Two strangers got home because you were willing to be seen.' : N === 1 ? 'One stranger got home because you were willing to be seen. One had to manage without you.' : 'You stayed in the dark, and two strangers had to manage without you.', o >= 3 ? 'You told the truth every time it cost you something. Nadia kept the earpiece charged.' : o >= 1 ? 'Some of it you said out loud. The rest is for Tuesdays.' : 'You brought every light back, and kept the reasons to yourself. Nadia is still waiting for hers.', 'Rekindle. An original story. City, people and rooms made in Blender; drawn with three.js. The voices are computer-made stand-ins until actors record them; the talking faces were made from them with NVIDIA Audio2Face-3D. Full credits: CREDITS.txt and NOTICE.']) { const p = document.createElement('p'); p.textContent = t; d.append(p); } add('Free run', () => this.free(), true); add('Main menu', () => this.menu()); }); this.mode = 'title'; this.input.active = false; this.input.unlock(); this.stage.setDusk(1); this.stage.memory.all = 1; }
  free() { this.fresh(); this.wear(false); this.freeRun = true; this.step = null; this.stage.setDusk(1); this.crowd.show(true); this.player.reset(this.place('a_roof'), 0); this.player.body.visible = true; this.hunter.on(true, new T.Vector3(30, 0, 11.5)); this.hunter.brain.go('away'); this.check = { p: this.player.p.clone(), yaw: 0 }; this.ui.hint(this.input.mode === 'touch' ? 'Hold <b>Leap</b> and let go. Everything here can be climbed' : 'Hold <kbd>Space</kbd> and let go. <kbd>E</kbd> dash, <kbd>F</kbd> surge. <kbd>Space</kbd> again in the air: fly. The whole island is open: hold <kbd>Shift</kbd> and climb', 11); this.input.lock(); }

  // ---- things that happen
  surge() { const p = this.player.p; this.surgeCount++; this.surgeAt([p.x, p.y + 1, p.z]); this.newSurge = true; this.warm(this.player.feetRoom >= 0 ? 3 : 7); this.stage.world.solid.blast(new T.Vector3(p.x, p.y + .4, p.z), 9, 7.5); this.later(1.1, () => this.bark('civilian_surge', 'SOMEONE', 12)); if (this.hunter.active && this.hunter.p.distanceTo(p) < FIGHT.surgeReach) { if (this.hunter.receive(FIGHT.surgePower, true, p)) this.slowFor(FIGHT.slow); } }
  surgeAt(p, quiet = false) { const m = this.stage.memory; this.stage.surgeLight(p, this.set.flashes); m.surge(p, quiet); this.audio.play('surge'); this.fx.surge({ x: p[0], y: p[1], z: p[2] }); this.look.peak = Math.max(this.look.peak, this.calm ? .4 : 1); if (!quiet) this.burst = { t: 0, seed: this.surgeCount, p: new T.Vector3(...p) }; }
  slowFor(s) { if (!this.calm) this.slow = s; }
  word(t, len = 1, mode = 'stamp') { this.words.push({ t: 0, len, text: t, mode, seed: this.words.length + 1 }); }
  heroBlow(n) { const h = this.hunter, p = this.player, d = new T.Vector3().subVectors(h.p, p.p), far = d.length(); if (h.active && !h.fight.down && far < FIGHT.reach && (d.x * Math.cos(p.yaw) - d.z * Math.sin(p.yaw)) / Math.max(far, .1) > .2) { const back = p.counter > 0, down = h.receive(FIGHT.power[n - 1] * (back ? 2.4 : 1), n === 3 || back, p.p); if (back) { p.counter = 0; this.word('COUNTER', .8); p.cam.kick = 9; } p.gain(.12); p.cam.kick = Math.max(p.cam.kick, down ? 11 : n === 3 ? 6 : 2.5); p.cam.shake = Math.max(p.cam.shake, n === 3 ? .6 : .32); this.stop = down ? .16 : back ? .12 : n === 3 ? .09 : .045; h.push = n; this.fx.hit(h.body.B.chest.getWorldPosition(new T.Vector3()).lerp(h.body.eyes(), n === 2 ? .2 : .75).addScaledVector(d.normalize(), -.18), n === 3); if (down) this.slowFor(FIGHT.slow); } }
  craneBlow(power, from) { const p = this.player, r = p.fight.receive(power); if (r === 'perfect') { p.energy = Math.min(100, p.energy + FIGHT.perfectEnergy); p.counter = 1.6; this.slowFor(FIGHT.slow); p.cam.kick = 8; this.audio.play('fight_perfect'); this.word('CLOSE', .7); } else if (r === 'dodged') this.audio.play('fight_miss'); else { const d = new T.Vector3().subVectors(p.p, from).setY(0).normalize(); p.v.x = d.x * 6.2; p.v.z = d.z * 6.2; p.v.y = 1.2; p.hurt = 1; p.hurtBy = this.rand() < .5 ? 'hit_chest' : 'hit_head'; p.cam.shake = .85; this.stop = .07; this.audio.play('fight_hurt'); LOOK.hurt.value = 1; this.fx.hit(p.body.eyes(), false); } }
  caught() { this.word('HE HAS YOU', 1.4); this.audio.play('power_down'); this.later(.9, () => { this.cover = 1; const c = this.check; this.player.reset(c.p, c.yaw); this.stage.memory.alert.level = 50; const far = this.nav.at(c.p.x > 0 ? -30 : 30, 0, 11.5, 6); this.hunter.on(true, new T.Vector3(...far.p)); this.warm(-20); if (this.step) this.step.done = 0; this.stage.cut = true; }); }
  bark(kind, who, near = 40) { if (this.scene || this.ui.choice || (this.barkAt[kind] ?? -99) > this.time - 9 || (this.ui.now && this.time < this.ui.now.until)) return; if (kind.startsWith('civ') && !this.crowd.all.some((c) => c.mine && c.p.distanceTo(this.player.p) < near)) return; if (who === 'CRANE' && this.hunter.p.distanceTo(this.player.p) > 38) return; const l = [...story.barks, ...more.barks].find((b) => b.kind === kind)?.lines; if (!l) return; this.barkAt[kind] = this.time; const t = l[Math.floor(this.rand() * l.length)]; const far = who === 'CRANE' ? this.hunter.p.distanceTo(this.player.p) : 7, c = this.player.cam.yaw, dx = this.hunter.p.x - this.player.p.x, dz = this.hunter.p.z - this.player.p.z; this.ui.say(who, t, this.ui.length(who, t) + .4, null, { gain: Math.min(1, 9 / (far + 4)), room: .5, pan: who === 'CRANE' ? Math.max(-.8, Math.min(.8, (dx * Math.sin(c) + dz * Math.cos(c)) / Math.max(far, 1))) : 0 }); }

  // ---- the loop
  frame(now) {
    if (this.broken) return; const st = this.stage, wait = this.slowNow || st.quality.lite ? st.pace.waiting(now) : 0; if (wait > 12) { this.trouble('stuck'); return; } if (wait) return; // the last picture is not finished: leave the computer free for keys and clicks
    const whole = Math.max(0, (now - this.last) / 1000); this.last = now; const real = Math.min(.25, whole); this.ran = (this.ran ?? 0) + real; this.pulse = (this.pulse ?? .016) * .8 + whole * .2; this.slowNow = this.pulse > .04; this.speedCheck(whole); if (this.broken) return;
    // A slow computer draws fewer pictures, but the clock keeps its pace: the time in between is played in small steps and not drawn.
    const n = this.mode === 'pause' || this.shooting ? 1 : Math.max(1, Math.ceil(real / .05 - 1e-6)), mode = this.mode;
    for (let i = 0; i < n; i++) {
      this.input.poll(real / n); if (this.input.has('pause')) { if (this.mode === 'play') this.pause(); else if (this.mode === 'pause') this.resume(); this.input.end(); }
      if (this.mode === 'pause' || this.shooting) { this.input.end(); return; } this.skim = this.blind = i < n - 1 && this.mode === mode; this.tick(real / n); this.skim = this.blind = false; this.input.end();
    }
    this.watch(now); if (this.slowNow || st.quality.lite) st.pace.mark(now);
  }
  tick(real) {
    let dt = real; if (this.stop > 0) { this.stop -= real; dt = real * .04; } else if (this.slow > 0) { this.slow -= real; dt = real * FIGHT.slowScale; }
    this.time += real; for (const x of [...(this.queue ?? [])]) if (this.time >= x.t) { this.queue.splice(this.queue.indexOf(x), 1); if (x.keep ? !this.scene : x.i === this.i) x.fn(); } const st = this.stage, m = st.memory, cam = st.camera;
    if (this.mode === 'title') this.title(dt); else if (this.scene) { const c = this.scene; if (c.wantPanels && !c.shooting) { c.shooting = true; this.shooting = true; c.shootPanels(this.art).finally(() => { this.shooting = false; this.last = performance.now(); }); return; } c.step(dt); m.advance(dt, false); if (c.done) this.sceneDone(); } else this.play(dt, real);
    this.crowd.update(dt, cam); st.world.updateTraffic(dt, m, this.scene ? [] : [this.player.p, ...(this.hunter.active ? [this.hunter.p] : []), ...this.crowd.running]);
    const inside = m.rooms.in([cam.position.x, cam.position.y, cam.position.z]) >= 0, sunny = st.dusk > .08 ? .9 : .25, lift = BOUNCE.value += ((this.scene ? 0 : inside ? .035 : st.dusk > .08 ? .11 : .035) - BOUNCE.value) * Math.min(1, dt * 3 + (this.scene ? 1 : 0)), here = m.at([cam.position.x, cam.position.y, cam.position.z]); this.fx.update(dt, cam.position, inside ? [.9 * sunny, .62 * sunny, .36 * sunny] : [.3 * (sunny + here), .24 * (sunny + here), .2 * (sunny + here)], inside); { const P = this.player, on = !this.scene && P.body.visible, b = on ? P.body : this.scene?.cast.MICAH ?? P.body, near = on && (P.fly || this.power.air > .02) ? st.world.floor(tv.copy(b.position), .4, 17) : this.scene?.air ? this.scene.air.floor : null, air = this.scene?.air; this.power.update(dt, b, on ? P.v : air?.v ?? ZERO, on ? !!P.fly : !!air, near, st.dusk > .08 ? [.95, .72, .52] : [.07 + .34 * here, .085 + .23 * here, .125 + .10 * here], cam.position); }
    const v = this.scene || this.mode !== 'play' ? 0 : this.player.speed, art = this.scene?.sc, s = this.look.advance(real, { memory: here, speed: v, near: this.hunter.near(8), indoors: inside, scene: art ? { S0: .12, S7: .3 }[art.id] ?? .16 : this.mode === 'title' ? .16 : undefined, freeze: LOOK.freeze.value > .5 }); LOOK.style.value = s * this.set.style; LOOK.speed.value = this.calm ? 0 : Math.max(0, Math.min(1, (v - 11) / 15)); LOOK.hurt.value = Math.max(0, LOOK.hurt.value - real * 1.6);
    this.audio.update(real, { memory: Math.max(m.all, m.share), speed: v, chase: this.hunter.active && this.hunter.brain.state === 'chase' && !this.scene, indoors: inside, scene: !!this.scene }); if (!this.blind) { st.frame(dt, this.focus()); this.draw(real); } else { st.time += dt; st.world.updateLights(cam.position, this.focus(), m, dt, st.time); for (const w of this.words) w.t += dt; if (this.burst) this.burst.t += dt; this.cover = Math.max(0, this.cover - real * 1.9); if (!this.skim) st.cut = true; } this.ui.update(real);
  }
  title(dt) { const cam = this.stage.camera, t = this.time * .05, m = this.person('MICAH'), y = this.titleY; m.want = m.motion.idle().step(dt); m.rate = 30; m.yaw = -.25; m.group.updateMatrixWorld(true); m.update(dt); cam.position.set(-34.9 + Math.sin(t) * .35, y + 1.35 + Math.sin(t * .7) * .1, -13.2 + Math.cos(t) * .2); cam.up.set(0, 1, 0); cam.lookAt(-24, y + 1.1 , -14.6 ); if (cam.fov !== 40) { cam.fov = 40; cam.updateProjectionMatrix(); } LOOK.focus.value = 2.6; LOOK.blur.value = .9; this.shotAt.copy(m.position); }
  play(dt, real) {
    const pl = this.player, i = this.input, m = this.stage.memory, look = Math.abs(i.look[0]) + Math.abs(i.look[1]); pl.idleLook = look > .0005 || i.mode === 'keys' && i.locked ? 0 : (pl.idleLook ?? 0) + real; pl.update(dt, i); { const w = this.stage.world, c = pl.cam, t = w.torch ??= { p: new T.Vector3(), dir: new T.Vector3() }; t.on = !pl.crouched && !pl.wall && m.at([pl.p.x, pl.p.y + 1, pl.p.z]) < .35; const cp = Math.cos(c.pitch); t.dir.set(Math.cos(c.yaw) * cp, -Math.sin(c.pitch) - .04, -Math.sin(c.yaw) * cp); t.p.copy(pl.p).add(new T.Vector3(Math.cos(pl.yaw) * .38 + Math.sin(c.yaw) * .24, pl.crouched ? .8 : 1.18, -Math.sin(pl.yaw) * .38 + Math.cos(c.yaw) * .24)); } this.hunter.update(dt, !!this.newSurge); this.exposure(dt); pl.camera(real, this.stage.camera); m.advance(dt); const f = pl.phase; if (pl.ground && pl.speed > 2 && Math.floor(f * 2) !== this.foot) { this.foot = Math.floor(f * 2); this.audio.play('step'); }
    LOOK.focus.value += (Math.max(2.4, pl.cam.now * (pl.speed > 8 ? 3 : 1.2)) - LOOK.focus.value) * Math.min(1, dt * 4); LOOK.blur.value = pl.speed < 3 ? .16 : .05;
    if (this.talkTo && this.time > this.talkAt) { const k = this.talkTo; this.talkTo = null; this.talk(k); } if (this.time > (this.idleBark ?? 12)) { this.idleBark = this.time + 22; if (m.at([pl.p.x, 1, pl.p.z]) < .3) this.bark('civilian_dark', 'SOMEONE', 9); }
    if (this.step) { const s = this.step, d = s.d, pls = d.place && this.stage.info.places[d.place], at = pls && Math.hypot(pl.p.x - pls[0], pl.p.y - pls[2], pl.p.z + pls[1]) < pls[3] && pl.ground; const seen = this.hunter.seen; if (s.advance({ dt, atPlace: at, newSurges: this.newSurge ? 1 : 0, share: m.share, seen, hidden: pl.hidden || pl.feetRoom >= 0 && !this.hunter.near(9), hunter: this.hunter.active ? this.hunter.p.distanceTo(pl.p) : 99 }) && !(d.type === 'restore' && (this.talking || this.rescue && !this.rescue.told))) { this.audio.play('step_done'); if (d.place) this.lastPlace = d.place; const nx = story.steps[this.i + 1]; if (nx?.type === 'cutscene') this.cover = 1; this.newSurge = false; this.go(this.i + 1); } } this.newSurge = false;
  }
  /** Exposure: being seen and lighting the street raise it, staying out of sight brings it down. */
  exposure(dt) {
    const pl = this.player, H = this.hunter; if (H.active) this.warm(dt * (H.seen ? 1.4 : pl.hidden ? -2.6 : pl.feetRoom >= 0 ? -1.1 : -.25)); else this.warm(-.15 * dt); const r = this.rescue; if (!r) return; const o = r.update(dt); if (o) { this.after(r.kind, o); if (o === 'lit') this.audio.play('step_done'); }
  }
  draw(dt) {
    const a = this.art, cam = this.stage.camera; a.begin(); const acc = [.05, .45, 1, 1]; if (this.scene) this.scene.draw(a);
    if (this.burst) { const b = this.burst; b.t += dt; if (b.t > .55) this.burst = null; else a.burst(b.t, .55, [1, .42, .08, 1], 960, 590, b.seed, .62, this.calm); } for (const w of [...this.words]) { w.t += dt; if (w.t >= w.len) this.words.splice(this.words.indexOf(w), 1); else a.word(w.t, w.len, w.text === 'RUN' ? acc : [.95, .05, .18, 1], w.text, w.mode, w.seed, this.calm); }
    if (this.cover > 0) { a.wipe(Math.min(1, this.cover * 1.15), true, acc, 3); this.cover = Math.max(0, this.cover - dt * 1.9); }
  }
  /** Auto graphics: if the frame rate stays low, draw fewer pixels first. Safe graphics may also draw more of them on a computer that has time to spare. When fewer pixels are not enough, offer a lighter picture. */
  speedCheck(dt) {
    if (q.has('test') || this.mode === 'pause' || this.mode === 'load') return; const f = this.fps; f.push(dt); const sum = f.reduce((a, b) => a + b, 0); if (f.length < 90 && !(sum > 5 && f.length > 3)) return; const s = [...f].sort((a, b) => a - b)[f.length >> 1]; f.length = 0;
    const st = this.stage, k = st.scale ?? 1, to = (v) => { st.scale = v; st.resize(innerWidth, innerHeight, devicePixelRatio); }; if (st.quality.lite) { if (s > 1 / 13 && k > .7) { this.fell = true; to(Math.max(.7, k * .85)); } else if (s < 1 / 50 && !this.fell && k < 2) to(Math.min(2, k * 1.25)); return; }
    if (this.auto && s > 1 / 42 && k > .55) to(Math.max(.55, k * .84)); if (s > .11) { if (this.auto && this.mode === 'title') { device.limit(s > .3 ? 'safe' : below(this.tier)); this.kept = {}; device.leave({}); location.reload(); } else this.offer(s); }
  }
}
import * as poses from './poses.js'; import { Film } from './film.js'; Game.prototype.poses = poses; Game.prototype.film = Film.of; Game.prototype.grade = LOOK; Game.prototype.more = more;
const game = new Game(); window.rekindle = game; game.open().catch((e) => { console.error(e); game.trouble('start'); });
