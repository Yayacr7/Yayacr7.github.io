// Plays the built game in Chromium with real keys, clicks and taps.
// Usage: npm run build && node tests/browser-test.mjs [port] [part]
// part: main, guide, islands, sizes, phone (all when left out; parts can run side by side)
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import http from 'node:http';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, extname } from 'node:path';
import { LANDMARKS } from '../src/data.js';

const req = createRequire(import.meta.url);
let pw;
try { pw = req('playwright'); } catch { pw = req(execSync('npm root -g').toString().trim() + '/playwright'); }
const { chromium, devices } = pw;

const ROOT = new URL('../dist/', import.meta.url).pathname;
const SHOTS = new URL('./shots/', import.meta.url).pathname;
mkdirSync(SHOTS, { recursive: true });
const PORT = +(process.argv[2] || 8851);
const PART = process.argv[3] || 'all', part = (n) => PART === 'all' || PART === n;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.txt': 'text/plain' };
const server = http.createServer((q, r) => {
  const f = join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(ROOT) || !existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' });
  r.end(readFileSync(f));
}).listen(PORT);
const BASE = `http://localhost:${PORT}/index.html`;

let pass = 0, fail = 0;
const check = (name, ok, extra = '') => { if (ok) { pass++; console.log('ok  ', name); } else { fail++; console.log('FAIL', name, extra); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const byId = Object.fromEntries(LANDMARKS.map((l) => [l.id, l]));

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
async function open(opts = {}, init) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, ...opts });
  if (init) await ctx.addInitScript(init);
  const page = await ctx.newPage();
  const errors = [], outside = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.route('**/*', (route) => {
    const u = route.request().url();
    if (!u.startsWith(`http://localhost:${PORT}/`)) { outside.push(u); route.abort(); } else route.continue();
  });
  await page.goto(BASE);
  await page.waitForFunction(() => window.__pp && document.getElementById('loading').classList.contains('gone'), null, { timeout: 60000 });
  return { ctx, page, errors, outside };
}
const st = (page) => page.evaluate(() => window.__pp.state);
const waitFor = (page, fn, arg, timeout = 15000) => page.waitForFunction(fn, arg, { timeout }).then(() => true, () => false);

// walk to (x, z) holding W/A/S/D relative to the camera (it starts behind, looking -z)
const held = new Set();
async function setKeys(page, want) {
  for (const k of [...held]) if (!want.has(k)) { await page.keyboard.up(k); held.delete(k); }
  for (const k of want) if (!held.has(k)) { await page.keyboard.down(k); held.add(k); }
}
async function walkTo(page, x, z, near = 1.2, timeout = 40000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    const s = await st(page), yaw = await page.evaluate(() => 0);
    const dx = x - s.x, dz = z - s.z;
    if (Math.hypot(dx, dz) < near) { await setKeys(page, new Set()); return true; }
    // camera yaw is 0 unless turned: forward is -z, right is +x
    const want = new Set();
    if (dz < -0.3) want.add('KeyW'); if (dz > 0.3) want.add('KeyS');
    if (dx > 0.3) want.add('KeyD'); if (dx < -0.3) want.add('KeyA');
    await setKeys(page, want); await sleep(60);
  }
  await setKeys(page, new Set());
  return false;
}

// ================= main journey =================
if (part('main')) {
  // Graphics fixed at High here: on this machine's software renderer, Auto would turn
  // shadows off part-way (a one-time shader rebuild), which hides the check below.
  const { ctx, page, errors, outside } = await open({}, () => { if (!localStorage.getItem('postcardplanet.save.v1')) localStorage.setItem('postcardplanet.save.v1', JSON.stringify({ guide: 99, settings: { gfx: 'high' } })); });
  check('no wall of text at the start', (await st(page)).modal === null);
  await page.screenshot({ path: SHOTS + '01-welcome.png' });
  await page.keyboard.press('Escape');
  const info0 = await page.evaluate(() => window.__pp.info());
  check('globe draws in few calls', info0.calls <= 12, info0.calls);

  // drag spins the globe
  const before = (await st(page)).orbit.lon;
  await page.mouse.move(700, 400); await page.mouse.down(); await page.mouse.move(500, 400, { steps: 8 }); await page.mouse.up();
  const after = (await st(page)).orbit.lon;
  check('dragging spins the globe', Math.abs(after - before) > 10, `${before} -> ${after}`);
  // wheel zooms
  const d0 = (await st(page)).orbit.dist; await page.mouse.wheel(0, -600); await sleep(100);
  check('mouse wheel zooms in', (await st(page)).orbit.dist < d0);

  // click the Eiffel Tower pin
  await page.evaluate(() => window.__pp.lookAt(48, 2)); await sleep(300);
  const p = await page.evaluate(() => window.__pp.pinScreen('eiffel'));
  await page.mouse.click(p.x, p.y); await sleep(200);
  check('clicking a pin selects it', (await st(page)).selected === 'eiffel', (await st(page)).selected);
  check('the pin card names it', (await page.textContent('#pc-name')) === 'Eiffel Tower');
  await page.screenshot({ path: SHOTS + '02-pin.png' });
  const progs0 = (await page.evaluate(() => window.__pp.info())).programs;
  await page.click('#pc-go');
  check('flying lands on the island', await waitFor(page, () => window.__pp.state.mode === 'island' && window.__pp.state.lm === 'eiffel'));
  await sleep(500);
  const info1 = await page.evaluate(() => window.__pp.info());
  check('island draws in few calls', info1.calls <= 28, info1.calls);
  await page.screenshot({ path: SHOTS + '03-island.png' });

  // walk to the sign with real keys and read it
  const sign = await page.evaluate(() => window.__pp.sign);
  check('walked to the sign with WASD', await walkTo(page, sign.x - 1.2, sign.z + 0.6));
  check('the action button offers the sign', (await page.textContent('#action-text')).includes('sign') && await page.isVisible('#action'));
  await page.keyboard.press('KeyE'); await sleep(300);
  let s = await st(page);
  check('E reads the sign and stamps the passport', s.modal === 'Eiffel Tower' && s.stamps === 1, JSON.stringify(s));
  check('the fact is shown', (await page.textContent('#modal-body')).includes('1889'));
  await page.screenshot({ path: SHOTS + '04-stamp.png' });
  await page.keyboard.press('Escape');
  await page.keyboard.press('KeyE'); await sleep(200);
  check('reading again does not stamp twice', (await st(page)).stamps === 1);
  await page.keyboard.press('Escape');

  // Q turns the camera
  await page.keyboard.down('KeyQ'); await sleep(500); await page.keyboard.up('KeyQ');
  await page.keyboard.down('KeyR'); await sleep(500); await page.keyboard.up('KeyR');
  check('Q and R turn the camera without errors', errors.length === 0, errors.join(' | '));

  // N goes to the next landmark
  await page.keyboard.press('KeyN');
  check('N flies to the next landmark', await waitFor(page, () => window.__pp.state.mode === 'island' && window.__pp.state.lm !== 'eiffel', null, 20000));
  s = await st(page);
  check('the next landmark is a near one', ['bigben', 'towerbridge', 'montstmichel', 'stonehenge'].includes(s.lm), s.lm);
  const second = s.lm;

  // click the ground near the sign: walks there and reads it by itself
  const g = await page.evaluate(() => window.__pp.groundScreen(window.__pp.sign.x, window.__pp.sign.z));
  await page.mouse.click(g.x, g.y);
  check('clicking the ground walks there and reads the sign', await waitFor(page, (n) => window.__pp.state.modal === n, byId[second].name, 15000));
  check('two stamps now', (await st(page)).stamps === 2);
  await page.keyboard.press('Escape');

  // passport
  await page.keyboard.press('KeyB'); await sleep(200);
  check('B opens the passport', (await st(page)).modal === 'Passport');
  check('the passport shows 2 stamped slots', (await page.locator('.stamp.got').count()) === 2);
  check('the passport has 43 slots', (await page.locator('.stamp').count()) === 43);
  await page.screenshot({ path: SHOTS + '05-passport.png' });
  await page.keyboard.press('Escape');

  // photo mode
  await page.keyboard.press('KeyP'); await sleep(200);
  check('P opens photo mode and hides the HUD', (await st(page)).photo && !(await page.isVisible('#tools')) && await page.isVisible('#photo-bar'));
  await page.click('#filters [data-f="Vintage"]');
  check('a filter can be picked', (await page.getAttribute('#filters [data-f="Vintage"]', 'aria-checked')) === 'true');
  await page.screenshot({ path: SHOTS + '06-photo.png' });
  await page.click('#snap'); await sleep(400);
  s = await st(page);
  check('Make postcard shows the postcard', s.modal === 'Your postcard' && !s.photo);
  const src = await page.getAttribute('#post-img', 'src');
  check('the postcard is a real picture', src.startsWith('data:image/png') && src.length > 50000, src.length);
  check('a download link is offered', (await page.getAttribute('.dl', 'download')).endsWith('.png'));
  check('a small copy is saved', (await page.evaluate(() => window.__pp.cards())) === 1);
  await page.screenshot({ path: SHOTS + '07-postcard.png' });
  await page.keyboard.press('Escape');

  // explore: search and continent filter
  await page.keyboard.press('KeyF'); await sleep(200);
  check('F opens Explore with the search box focused', (await st(page)).modal === 'Explore' && await page.evaluate(() => document.activeElement.id === 'ex-q'));
  await page.keyboard.type('hoan kiem'); await sleep(100);
  check('search without accents finds Hoàn Kiếm Lake', (await page.locator('#ex-list button').count()) === 1 && (await page.textContent('#ex-list')).includes('Hoàn Kiếm'));
  await page.fill('#ex-q', '');
  await page.click('#ex-chips [data-c="Oceania"]');
  check('the Oceania filter lists 3 places', (await page.locator('#ex-list button').count()) === 3);
  check('the globe shows only 3 pins', (await page.evaluate(() => window.__pp.shown())) === 3);
  await page.click('#ex-chips [data-c=""]');
  await page.fill('#ex-q', 'golden bridge');
  await page.click('#ex-list button');
  check('picking a search result flies there', await waitFor(page, () => window.__pp.state.lm === 'goldenbridge', null, 20000));
  await sleep(400);
  await page.screenshot({ path: SHOTS + '08-goldenbridge.png' });

  // Esc goes back to the globe
  await page.keyboard.press('Escape');
  check('Esc on an island goes back to the globe', (await st(page)).mode === 'globe');

  // daily mystery
  const target = byId[await page.evaluate(() => window.__pp.mystery())];
  await page.keyboard.press('KeyM'); await sleep(200);
  check('M opens the Daily Mystery', (await st(page)).modal === 'Daily Mystery Destination');
  check('one clue is shown at first', (await page.locator('.clue').count()) === 1);
  await page.click('#my-more'); await sleep(100);
  check('a second clue can be opened', (await page.locator('.clue').count()) === 2);
  await page.screenshot({ path: SHOTS + '09-mystery.png' });
  await page.click('#my-go'); await sleep(200);
  check('guessing hides the pins', (await st(page)).guessing && (await page.evaluate(() => window.__pp.shown())) === 0);
  await page.evaluate(([la, lo]) => window.__pp.lookAt(la, lo), [Math.max(-70, Math.min(70, target.lat)), target.lon]); await sleep(300);
  const tp = await page.evaluate(([la, lo]) => window.__pp.screenOf(la, lo), [target.lat, target.lon]);
  await page.mouse.click(tp.x, tp.y); await sleep(200);
  check('clicking the globe places a guess', await page.isVisible('#guess-bar'));
  await page.click('#guess-ok');
  check('locking in shows the result', await waitFor(page, () => window.__pp.state.modal === 'Daily Mystery: result', null, 8000));
  const res = await page.textContent('#modal-body');
  check('the result names the answer', res.includes(target.name));
  const pts = +((await page.textContent('.score-big')).replace(/,/g, ''));
  check('a close guess scores high (clue cost included)', pts >= 4000 && pts <= 5500, pts);
check('without OpenGame the leaderboard says where it works', await waitFor(page, () => document.getElementById('lb')?.textContent.includes('OpenGame'), null, 8000));
  await page.screenshot({ path: SHOTS + '10-result.png' });
  await page.keyboard.press('Escape');
  await page.keyboard.press('KeyM'); await sleep(200);
  check('one guess a day: M shows the result again', (await st(page)).modal === 'Daily Mystery: result');
  await page.keyboard.press('Escape');

  const progs1 = (await page.evaluate(() => window.__pp.info())).programs;
  check('no new shaders were built during play', progs1 === progs0, `${progs0} -> ${progs1}`);

  // reload keeps everything
  await page.reload();
  await page.waitForFunction(() => window.__pp && document.getElementById('loading').classList.contains('gone'), null, { timeout: 60000 });
  s = await st(page);
  check('after reload: stamps kept, no guide again', s.stamps === 2 && s.modal === null, JSON.stringify(s));
  check('after reload: postcard kept', (await page.evaluate(() => window.__pp.cards())) === 1);
  await page.keyboard.press('KeyM'); await sleep(200);
  check('after reload: today\'s mystery stays done', (await st(page)).modal === 'Daily Mystery: result');
  await page.keyboard.press('Escape');

  // settings: reset needs two taps
  await page.click('[data-act="settings"]'); await sleep(100);
  await page.click('#st-reset');
  check('reset asks again before erasing', (await st(page)).stamps === 2);
  await page.click('#st-reset'); await sleep(100);
  check('the second tap resets the passport', (await st(page)).stamps === 0);

  check('main journey: no errors', errors.length === 0, errors.join(' | '));
  check('main journey: no outside requests', outside.length === 0, outside.join(' '));
  await ctx.close();
}

// ================= first visit: the picture guide, then everything on one island =================
if (part('guide')) {
  const { ctx, page, errors } = await open();
  const pl = () => page.evaluate(() => window.__pp.play), vis = (q) => page.isVisible(q);
  check('first visit: the picture guide shows, no text card', await vis('#guide') && await vis('#point') && (await st(page)).modal === null);
  check('guide: five words or fewer at a time', (await page.textContent('#guide-word')).split(' ').length <= 5);
  for (let i = 0; i < 5 && (await pl()).guide === 0; i++) { await page.mouse.move(800, 380); await page.mouse.down(); await page.mouse.move(520, 380, { steps: 8 }); await page.mouse.up(); await sleep(250); }
  check('guide: spinning the globe moves it on', (await pl()).guide === 1);
  await sleep(1500);
  const at = await page.evaluate(() => { const q = document.getElementById('point').style; return [parseFloat(q.left), parseFloat(q.top)]; });
  await page.mouse.click(...at); await sleep(300);
  check('guide: the hand points at a pin you can really click', !!(await st(page)).selected);
  await page.click('#pc-go');
  check('guide: it follows you to the island', await waitFor(page, () => window.__pp.play.guide === 2 && window.__pp.state.mode === 'island', null, 20000));
  check('guide: footprints lead the way', await waitFor(page, () => window.__pp.play.trail, null, 15000));
  check('the to-do pictures show, all still to do', (await page.locator('#todo i').count()) === 4 && (await page.locator('#todo .ok').count()) === 0);
  const click = async (q) => { const g = await page.evaluate(([x, z]) => window.__pp.groundScreen(x, z), [q.x, q.z]); await page.mouse.click(g.x, g.y); };
  await click(await page.evaluate(() => window.__pp.sign));
  check('guide: reading the sign', await waitFor(page, () => window.__pp.state.modal));
  await page.click('#sg-stay');
  check('guide: next, the wonder', await waitFor(page, () => window.__pp.play.guide === 3));
  await page.evaluate(() => { const p = window.__pp.play.pad; window.__pp.put(p.x, p.z + 0.8); });
  check('the button says what will happen', await waitFor(page, () => { const b = document.getElementById('action'); return !b.hidden && !document.getElementById('action-text').textContent.includes('sign'); }));
  await page.keyboard.press('KeyE');
  check('E brings the landmark to life', await waitFor(page, () => window.__pp.play.fx && window.__pp.play.done.wonder));
  await page.screenshot({ path: SHOTS + '12-wonder.png' });
  check('the wonder ends by itself and the guide moves on to the friend', await waitFor(page, () => !window.__pp.play.fx && window.__pp.play.guide === 4, null, 40000));
  for (let i = 0; i < 5 && !(await pl()).friend.met; i++) { await click((await pl()).friend); await sleep(2500); }
  const v = await pl();
  check('clicking the animal walks over and pets it', v.friend.met && v.done.friend, JSON.stringify(v.friend));
  await page.evaluate(() => window.__pp.put(-3, 9.5));
  check('the friend follows you', await waitFor(page, () => { const f = window.__pp.play.friend, s = window.__pp.state; return Math.hypot(f.x - s.x, f.z - s.z) < 2.9; }, null, 25000));
  for (const [i, k] of v.keeps.entries()) { await page.evaluate(([x, z]) => window.__pp.put(x, z), [k.x, k.z]); check(`keepsake ${i + 1} is picked up by walking into it`, await waitFor(page, (n) => window.__pp.play.done.keeps === n, i + 1)); }
  check('island finished: all four pictures are gold', (await pl()).done.all && (await page.locator('#todo .ok').count()) === 4);
  const lm = (await st(page)).lm;
  await page.keyboard.press('KeyN');
  check('leaving for the next trip ends the guide', await waitFor(page, () => window.__pp.play.guide === 99, null, 5000));
  await waitFor(page, () => window.__pp.state.mode === 'island', null, 20000);
  await page.keyboard.press('KeyB'); await sleep(200);
  check('the finished stamp is gold', (await page.locator(`.stamp.gold[data-id="${lm}"]`).count()) === 1);
  await page.click('[data-t="friends"]');
  check('the Friends page shows 43 animals, 1 met', (await page.locator('.friend').count()) === 43 && (await page.locator('.friend.met').count()) === 1);
  await page.keyboard.press('Escape');
  let a = await page.evaluate(() => window.__pp.audio());
  const cont = byId[(await st(page)).lm].continent;
  check('music plays, with this continent\'s tune', a.on && a.state === 'running' && a.tune === cont && a.music > 0.1, JSON.stringify(a));
  await page.keyboard.press('Escape'); await sleep(200);
  check('back on the globe the globe tune plays', (await page.evaluate(() => window.__pp.audio())).tune === 'globe');
  await page.click('[data-act="settings"]');
  await page.locator('#st-music').fill('0'); await sleep(900);
  a = await page.evaluate(() => window.__pp.audio());
  check('the music slider turns only the music off', a.music < 0.02 && a.sfx > 0.3, JSON.stringify(a));
  await page.click('#st-help');
  check('How to play is 8 pictures', (await page.locator('.how svg').count()) === 8);
  await page.screenshot({ path: SHOTS + '13-help.png' });
  await page.click('#hp-guide'); await sleep(200);
  check('"Show me around" starts the guide again', (await pl()).guide === 0 && await vis('#guide'));
  await page.click('#guide-skip'); await sleep(200);
  check('Skip hides the guide', !(await vis('#guide')));
  await page.reload();
  await page.waitForFunction(() => window.__pp && document.getElementById('loading').classList.contains('gone'), null, { timeout: 60000 });
  check('after reload: friends, music setting and skipped guide are kept', await page.evaluate((id) => { const s = JSON.parse(localStorage.getItem('postcardplanet.save.v1')); return s.play[id].f === 1 && s.play[id].k === 7 && s.settings.musicVol === 0 && s.guide === 99; }, lm) && !(await vis('#guide')));
  check('guide journey: no errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
  // a save from the first version: no guide, muted stays muted
  const old = await open({}, () => localStorage.setItem('postcardplanet.save.v1', JSON.stringify({ v: 1, stamps: { eiffel: '2026-12-11' }, welcomed: true, settings: { sound: false } })));
  await old.page.click('[data-act="settings"]');
  check('old saves: stamps kept, no guide, sound still off', (await st(old.page)).stamps === 1 && !(await old.page.isVisible('#guide')) && (await old.page.inputValue('#st-music')) === '0' && (await old.page.inputValue('#st-sound')) === '0');
  check('old saves: no errors', old.errors.length === 0, old.errors.join(' | '));
  await old.ctx.close();
}

// ================= storage blocked =================
if (part('phone')) {
  const { ctx, page, errors } = await open({}, () => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); });
  await page.keyboard.press('Escape');
  check('blocked storage: the game still starts', (await st(page)).mode === 'globe');
  check('blocked storage: it says progress is not kept', (await page.textContent('#toast')).includes('not keeping progress'));
  await page.evaluate(() => window.__pp.enter('taj')); await sleep(300);
  check('blocked storage: islands still work', (await st(page)).lm === 'taj');
  check('blocked storage: no errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

// ================= every island opens =================
if (part('islands')) {
  const { ctx, page, errors } = await open();
  await page.keyboard.press('Escape');
  let worst = 0;
  for (const l of LANDMARKS) {
    await page.evaluate((id) => window.__pp.enter(id), l.id);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const i = await page.evaluate(() => window.__pp.info());
    worst = Math.max(worst, i.calls);
    await page.evaluate(() => { window.__pp.wonder(); window.__pp.fxTime(3); }); await sleep(60);
    worst = Math.max(worst, (await page.evaluate(() => window.__pp.info())).calls);
    if (!(await page.evaluate(() => window.__pp.play.fx))) check(`${l.id}: the wonder plays`, false);
  }
  check('all 43 islands open without errors', errors.length === 0, errors.join(' | '));
  check('every island draws in 28 calls or fewer, wonders too', worst <= 28, worst);
  await ctx.close();
}

// ================= OpenGame screen sizes =================
if (part('sizes')) for (const [w, h] of [[1280, 720], [1366, 768], [1920, 1080], [2560, 1440], [1024, 768]]) {
  const { ctx, page, errors } = await open({ viewport: { width: w, height: h } });
  await page.keyboard.press('Escape');
  const box = await page.evaluate(() => { const r = document.getElementById('tools').getBoundingClientRect(); const c = document.getElementById('game'); return { right: r.right, bottom: r.bottom, px: c.width * c.height, sw: document.documentElement.scrollWidth }; });
  check(`${w}x${h}: tool buttons fit on screen`, box.right <= w && box.sw <= w, JSON.stringify(box));
  check(`${w}x${h}: drawing stays inside the 1080p pixel budget`, box.px <= 1920 * 1080 + 10, box.px);
  await page.evaluate(() => window.__pp.enter('eiffel')); await sleep(200);
  const pl = await page.evaluate(() => { const a = document.getElementById('place').getBoundingClientRect(), b = document.getElementById('tools').getBoundingClientRect(), c = document.getElementById('rank').getBoundingClientRect(); const hit = (p, q) => p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom; return hit(a, b) || hit(a, c); });
  check(`${w}x${h}: place name does not overlap the buttons`, !pl);
  check(`${w}x${h}: no errors`, errors.length === 0, errors.join(' | '));
  await ctx.close();
}

// ================= phone: touch only =================
if (part('phone')) {
  const { ctx, page, errors } = await open({ ...devices['iPhone 13'] });
  await page.tap('#guide-skip');
  await page.evaluate(() => window.__pp.lookAt(21, 105)); await sleep(300);
  const p = await page.evaluate(() => window.__pp.pinScreen('hoankiem'));
  await page.touchscreen.tap(p.x, p.y); await sleep(200);
  check('phone: tapping a pin selects it', (await st(page)).selected === 'hoankiem', (await st(page)).selected);
  await page.tap('#pc-go');
  check('phone: tapping Fly lands on the island', await waitFor(page, () => window.__pp.state.lm === 'hoankiem', null, 20000));
  const g = await page.evaluate(() => window.__pp.groundScreen(window.__pp.sign.x, window.__pp.sign.z));
  await page.touchscreen.tap(g.x, g.y);
  check('phone: tapping near the sign walks there and reads it', await waitFor(page, () => window.__pp.state.modal === 'Hoàn Kiếm Lake', null, 15000));
  await page.screenshot({ path: SHOTS + '11-phone.png' });
  await page.keyboard.press('Escape'); await sleep(300);
  for (let i = 0; i < 6 && !(await page.evaluate(() => window.__pp.play.friend.met)); i++) {
    // walk on by tapping: the animal itself when it is on screen, else the ground on its side
    const g = await page.evaluate(() => { const f = window.__pp.play.friend, q = window.__pp.groundScreen(f.x, f.z), w = window.innerWidth; return { x: Math.max(24, Math.min(w - 24, q.x)), y: Math.max(260, Math.min(480, q.y)) }; });
    await page.touchscreen.tap(g.x, g.y); await sleep(2500);
  }
  check('phone: tapping walks to the animal and pets it', await page.evaluate(() => window.__pp.play.friend.met));
  const sw = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  check('phone: nothing sticks out sideways', sw);
  check('phone: no errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

await browser.close(); server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
