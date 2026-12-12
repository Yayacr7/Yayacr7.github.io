// Plays the built game in Chromium with real key presses: title, all three
// rooms solved through the keyboard, replay, menus, resize, and frame counts.
// Usage: node tests/browser-test.mjs [port]  (serves dist/ itself)
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const req = createRequire(import.meta.url);
let pw;
try { pw = req('playwright'); } catch { pw = req(execSync('npm root -g').toString().trim() + '/playwright'); }
const { chromium } = pw;
import http from 'node:http';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, extname } from 'node:path';

const root = new URL('../dist/', import.meta.url).pathname;
const shots = new URL('../tests/shots/', import.meta.url).pathname;
mkdirSync(shots, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.txt': 'text/plain' };
const server = http.createServer((req, res) => {
  const p = join(root, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(root) || !existsSync(p)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' });
  res.end(readFileSync(p));
});
await new Promise((r) => server.listen(0, r));
const url = `http://localhost:${server.address().port}/`;

let pass = 0, fail = 0;
const check = (name, ok, extra = '') => { if (ok) pass++; else { fail++; console.log('FAIL', name, extra); } };

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
// Software rendering here runs about 10 fps at laptop sizes; a small window keeps
// the keyboard bot's timing honest. All OpenGame sizes are checked further down.
const page = await browser.newPage({ viewport: { width: 800, height: 500 } });
// Pin the graphics tier so the shader-count check compares like with like
// (Auto may turn shadows off under software rendering, which recompiles by design).
await page.addInitScript(() => { if (!localStorage.getItem('loopline.v1')) localStorage.setItem('loopline.v1', JSON.stringify({ settings: { quality: 'high' } })); });
const errors = [];
const outside = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('request', (r) => { if (!r.url().startsWith(url) && !r.url().startsWith('data:')) outside.push(r.url()); });

const L = () => page.evaluate(() => ({ ...window.__loopline, live: window.__loopline.live, mode: window.__loopline.mode, menu: window.__loopline.menu, loop: window.__loopline.loop, tick: window.__loopline.tick, won: window.__loopline.won, room: window.__loopline.room }));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

await page.goto(url);
await page.waitForFunction(() => window.__loopline && window.__loopline.mode === 'title', null, { timeout: 15000 });
check('title screen shows', (await L()).menu === 'title');
await sleep(1500);
await page.screenshot({ path: shots + '01-title.png' });
const programsAtTitle = await page.evaluate(() => window.__loopline.programs);

// Walk the live runner to a tile centre with real key presses (arrows).
async function goTo(tx, tz, precise = true, limitMs = 9000) {
  const tol = precise ? 280 : 420;
  const t0 = Date.now();
  const held = new Set();
  const set = async (want) => {
    for (const k of held) if (!want.has(k)) { await page.keyboard.up(k); held.delete(k); }
    for (const k of want) if (!held.has(k)) { await page.keyboard.down(k); held.add(k); }
  };
  while (Date.now() - t0 < limitMs) {
    const s = await L();
    if (!s.live || s.mode !== 'play') { await sleep(30); continue; }
    const cx = tx * 1000 + 500, cz = tz * 1000 + 500;
    const dx = cx - s.live.x, dz = cz - s.live.z;
    if (Math.abs(dx) < tol && Math.abs(dz) < tol) { await set(new Set()); return true; }
    const want = new Set();
    if (dx > 200) want.add('ArrowRight'); else if (dx < -200) want.add('ArrowLeft');
    if (dz > 200) want.add('ArrowDown'); else if (dz < -200) want.add('ArrowUp');
    await set(want);
    // Close in: short taps so a slow software-rendered frame cannot overshoot.
    if (precise && Math.abs(dx) < 700 && Math.abs(dz) < 700) { await sleep(25); await set(new Set()); await sleep(60); } else await sleep(16);
  }
  await set(new Set());
  return false;
}
async function waitFor(fn, ms = 20000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { const s = await L(); if (fn(s)) return s; await sleep(50); }
  return await L();
}
async function waitPlay() { return waitFor((s) => s.mode === 'play' && !s.menu); }
async function waitTick(t) { return waitFor((s) => s.tick >= t || s.mode !== 'play'); }
async function endLoop() { await page.keyboard.press('Space'); await waitFor((s) => s.mode === 'play' && s.tick === 0, 5000); }

// Walk a list of tiles in order (corners of the route).
async function route(points, precise = true) { for (let i = 0; i < points.length; i++) if (!(await goTo(points[i][0], points[i][1], precise && i === points.length - 1))) return false; return true; }

// ---- Room 1: The Lobby ----
await page.keyboard.press('Enter'); // Play is focused
const s1 = await waitPlay();
check('Play starts room 1', s1.room === 'lobby' && s1.loop === 1);
await sleep(600);
await page.screenshot({ path: shots + '02-room1-start.png' });
check('loop waits for first move', (await L()).tick === 0);
await route([[2, 4]]);
check('loop clock started on move', (await L()).tick > 0);
await endLoop();
check('loop 2 begins after Space', (await L()).loop === 2);
await route([[2, 3], [6, 3], [9, 3], [10, 2]], false);
await page.screenshot({ path: shots + '03-room1-loot.png' });
await route([[9, 3], [6, 3], [3, 3], [2, 5], [2, 6]]);
let w = await waitFor((s) => s.menu === 'win', 6000);
check('room 1 cracked through the keyboard', w.menu === 'win', JSON.stringify(w));
await page.screenshot({ path: shots + '04-room1-win.png' });

// Replay from the win screen.
await page.click('#w-replay');
await waitFor((s) => s.mode === 'replay', 3000);
await sleep(1500);
await page.screenshot({ path: shots + '05-room1-replay.png' });
w = await waitFor((s) => s.menu === 'win', 15000);
check('replay returns to the win screen', w.menu === 'win');

// ---- Room 2: Laser Hall ----
await page.click('#w-next');
let s = await waitPlay();
check('next room is Laser Hall', s.room === 'laser-hall');
await route([[2, 3]]);
console.log('R2 before end', JSON.stringify((await L()).world), (await L()).tick);
await sleep(500);
console.log('R2 later', JSON.stringify((await L()).world), (await L()).tick);
await endLoop();
console.log('R2 after end', JSON.stringify((await L()).world));
await route([[2, 2], [8, 2], [12, 2]]);
await endLoop();
await page.screenshot({ path: shots + '06-room2-loop3.png' });
// Wait until loop 2 has reached its plate (about 3 s) before crossing the laser.
await route([[2, 2], [7, 2]]);
await waitFor((s) => s.world.lasers.E === true, 15000);
await route([[9, 2], [12, 3], [12, 5]], false);
await page.screenshot({ path: shots + '07-room2-loot.png' });
await route([[12, 3], [9, 2], [6, 2], [3, 4], [2, 5]]);
w = await waitFor((s) => s.menu === 'win', 6000);
check('room 2 cracked through the keyboard', w.menu === 'win', JSON.stringify(w));

// ---- Room 3: The Vault ----
await page.click('#w-next');
s = await waitPlay();
check('next room is The Vault', s.room === 'vault');
await route([[2, 3]]);
await endLoop();
// Loop 2: go to v, wait, hold it, then run to e.
await route([[2, 2], [7, 2], [15, 1]]);
await waitTick(400);
await route([[9, 1]]);
await endLoop();
// Loop 3: carrier. Enter the hall, wait by the vault door, in, loot, out via K.
await route([[2, 2], [7, 2], [11, 3]]);
await waitFor((s) => s.world.doors.V === true, 15000);
await route([[11, 5], [11, 6], [10, 6]]);
await page.screenshot({ path: shots + '08-room3-vault.png' });
await waitFor((s) => s.world.lasers.E === true && s.world.doors.K === true, 15000);
await route([[7, 6], [5, 6], [2, 5]]);
w = await waitFor((s) => s.menu === 'win', 6000);
check('room 3 cracked through the keyboard', w.menu === 'win', JSON.stringify(w));
await page.screenshot({ path: shots + '09-room3-win.png' });
const best = await page.evaluate(() => window.__loopline.best);
check('all three rooms saved as cracked', Object.keys(best).length === 3, JSON.stringify(best));

// ---- Paradox: block a past loop in the vault ----
await page.click('#w-retry');
await waitPlay();
await route([[2, 3]]);
console.log('before end', JSON.stringify((await L()).world));
await endLoop();
console.log('after end', JSON.stringify((await L()).world));
await route([[2, 2]]);
await waitTick(520);
await route([[7, 2], [9, 1]]);
await endLoop();
await route([[2, 2], [7, 2], [15, 1]]);
await waitFor((s) => s.tick >= 760 || s.world.runners.some((r) => r[2]), 30000);
const lanesOff = await page.evaluate(() => document.querySelectorAll('.lane.off').length);
check('blocking a past loop marks it off-script', lanesOff >= 1, JSON.stringify(await L()));
await page.screenshot({ path: shots + '10-paradox.png' });

// ---- Pause, undo, settings ----
await page.keyboard.press('Escape');
check('Esc opens pause', (await L()).menu === 'pause');
await page.keyboard.press('Escape');
await sleep(300);
check('Esc closes pause', (await L()).menu === null, JSON.stringify(await L()));
const before = (await L()).loop;
await page.keyboard.press('KeyZ');
await waitFor((s) => s.mode === 'play' && s.tick === 0, 4000);
check('Z erases the last loop', (await L()).loop === before - 1);

// ---- Frame budget on the busiest room ----
const stats = await page.evaluate(() => ({ draws: window.__loopline.draws, tris: window.__loopline.triangles, programs: window.__loopline.programs, q: window.__loopline.quality }));
console.log('draws', stats.draws, 'triangles', stats.tris, 'programs', stats.programs, '|', stats.q);
check('draw calls under budget (120)', stats.draws < 120, String(stats.draws));
check('no new shader programs after the title', stats.programs === programsAtTitle, `${programsAtTitle} -> ${stats.programs}`);

// ---- Replay code from the title ----
await page.keyboard.press('Escape');
await page.click('#p-menu');
await waitFor((s) => s.menu === 'title');
await page.click('#btn-code');
await page.fill('#code-in', 'LL1-nonsense');
await page.click('#code-go');
check('bad replay code refused', (await page.textContent('#code-msg')).includes('does not look right'));
await page.fill('#code-in', best.vault.code);
await page.click('#code-go');
s = await waitFor((s) => s.mode === 'replay', 3000);
check('replay code plays', s.mode === 'replay' && s.room === 'vault');
await waitFor((s) => s.menu === 'codebox', 20000);
check('code replay ends with the heist working', (await page.textContent('#code-msg')).includes('worked'));

// ---- Every desktop size from OpenGame's limits, resized without reload ----
for (const [vw, vh] of [[1920, 1080], [2560, 1440], [3440, 1440], [1024, 640], [1366, 768]]) {
  await page.setViewportSize({ width: vw, height: vh });
  await sleep(300);
  const sz = await page.evaluate(() => { const c = document.getElementById('game'); return { w: c.width, h: c.height, sw: document.documentElement.scrollWidth, cw: innerWidth }; });
  check(`${vw}x${vh} canvas within the pixel budget`, sz.w * sz.h <= 1920 * 1080 * 1.01, JSON.stringify(sz));
  check(`${vw}x${vh} no sideways scroll`, sz.sw <= sz.cw);
  await page.screenshot({ path: shots + `size-${vw}x${vh}.png` });
}

check('no page errors', errors.length === 0, errors.join('\n'));
check('no requests outside the game', outside.length === 0, outside.join('\n'));
await browser.close();
server.close();
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
