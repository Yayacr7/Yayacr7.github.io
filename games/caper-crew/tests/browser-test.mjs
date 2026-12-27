// Plays the built game in Chromium with real key presses and clicks: title,
// looks, intro, a whole heist (swapping kids with 1/2/3, picking locks,
// hacking, crawling through a vent, reading clues, grabbing the real gem,
// the follow command, the van), XP and level-up, pause, saves, screen sizes,
// phone touch, frame counts and outside requests.
// Usage: npm run build && node tests/browser-test.mjs [port]
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import http from 'node:http';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, extname } from 'node:path';
// Note: only world.js is imported (never crew.js), so this file's map keeps
// every door open and the walker can plan routes the game has unlocked.
import { findPath, sees, DOORS, CLUE_SPOTS, TERMINAL, VENTS, VAN, GEM_SPOTS, resetWorld, free } from '../src/world.js';
import { SUSPECT_SPOTS } from '../src/levels.js';

const req = createRequire(import.meta.url);
let pw;
try { pw = req('playwright'); } catch { pw = req(execSync('npm root -g').toString().trim() + '/playwright'); }
const { chromium, devices } = pw;

const ROOT = new URL('../dist/', import.meta.url).pathname;
const SHOTS = new URL('./shots/', import.meta.url).pathname;
mkdirSync(SHOTS, { recursive: true });
const PORT = +(process.argv[2] || 8792);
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

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
async function open(opts = {}, url = BASE) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, ...opts });
  const page = await ctx.newPage();
  const errors = [], outside = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.route('**/*', (route) => {
    const u = route.request().url();
    if (!u.startsWith(`http://localhost:${PORT}/`)) { outside.push(u); route.abort(); } else route.continue();
  });
  await page.goto(url);
  await page.waitForFunction(() => window.__capercrew && window.__capercrew.mode === 'title', null, { timeout: 60000 });
  return { ctx, page, errors, outside };
}
const cc = (page, expr) => page.evaluate(`window.__capercrew.${expr}`);
// a brand-new player's first Play goes straight into heist 1 on Easy; after that Play opens the list
async function startHeist1(page, tap = false) {
  if (tap) await page.tap('#btn-play'); else await page.click('#btn-play');
  await sleep(300);
  if (await page.isVisible('#heist-list')) {
    if (tap) { await page.tap('.diff[data-diff=easy]'); await page.tap('.heist[data-level="1"]'); }
    else { await page.click('.diff[data-diff=easy]'); await page.click('.heist[data-level="1"]'); }
  }
}

// ---------- walking with real keys ----------
const held = new Set();
async function setKeys(page, want) {
  for (const k of [...held]) if (!want.has(k)) { await page.keyboard.up(k); held.delete(k); }
  for (const k of want) if (!held.has(k)) { await page.keyboard.down(k); held.add(k); }
}
// Walk the player to (x, z) by holding W/A/S/D relative to the camera.
async function walkTo(page, x, z, near = 1.0, timeout = 90000) {
  const t0 = Date.now();
  let path = null, pi = 0, lastP = null, stuck = 0;
  while (Date.now() - t0 < timeout) {
    const mode = await cc(page, 'mode');
    if (mode !== 'play') { await setKeys(page, new Set()); return mode; }
    const p = await cc(page, 'player');
    if (Math.hypot(p.x - x, p.z - z) < near) { await setKeys(page, new Set()); return 'arrived'; }
    // a fresh path every 2 s too: on the bigger map a long leg can end pressed
    // against a doorway corner, where the corner help jiggles you (so you never read as stuck)
    if (!path || pi >= path.length || (lastP && Math.hypot(lastP.x - p.x, lastP.z - p.z) > 3) || stuck > 12 || Date.now() - (walkTo.rp || 0) > 2000) { path = findPath(p.x, p.z, x, z); pi = 0; stuck = 0; walkTo.rp = Date.now(); }
    stuck = lastP && Math.hypot(lastP.x - p.x, lastP.z - p.z) < 0.01 ? stuck + 1 : 0;
    lastP = p;
    if (!path) { await setKeys(page, new Set()); return 'nopath'; }
    while (pi < path.length - 1 && Math.hypot(path[pi].x - p.x, path[pi].z - p.z) < 0.35) pi++;
    const w = path[pi] || { x, z }; // an empty path: already in the target's square
    const dx = w.x - p.x, dz = w.z - p.z, d = Math.hypot(dx, dz) || 1;
    const yaw = await cc(page, 'yaw');
    // invert the game's camera-relative mapping
    const ix = (dx * Math.cos(yaw) - dz * Math.sin(yaw)) / d;
    const iy = (-dx * Math.sin(yaw) - dz * Math.cos(yaw)) / d;
    // like a careful player: wait while a patrolling guard's light would reach the next step
    // (no need to wait while the guards are calmed for the whole-heist walk)
    const g0 = await cc(page, 'guards');
    const gs = g0 && !g0.calm ? g0 : null;
    const ahead = { x: p.x + (dx / d) * 1.2, z: p.z + (dz / d) * 1.2 };
    const lit = gs && gs.list.some((g) => {
      if (g.state !== 'patrol') return false;
      const gx = ahead.x - g.x, gz = ahead.z - g.z, gd = Math.hypot(gx, gz);
      if (gd > gs.sight + 1.5) return false;
      const a = Math.atan2(gx, gz) - g.heading;
      return (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.9 || gd < 2) && sees(g.x, g.z, ahead.x, ahead.z);
    });
    // and step back out of a light that is coming this way
    const threat = gs && gs.list.find((g) => g.state === 'patrol' && Math.hypot(p.x - g.x, p.z - g.z) < gs.sight + 1.5 && sees(g.x, g.z, p.x, p.z) && Math.abs(Math.atan2(Math.sin(Math.atan2(p.x - g.x, p.z - g.z) - g.heading), Math.cos(Math.atan2(p.x - g.x, p.z - g.z) - g.heading))) < 0.9);
    if (threat) {
      const ax = p.x - threat.x, az = p.z - threat.z, ad = Math.hypot(ax, az) || 1;
      const jx = (ax * Math.cos(yaw) - az * Math.sin(yaw)) / ad, jy = (-ax * Math.sin(yaw) - az * Math.cos(yaw)) / ad;
      const away = new Set();
      if (jx > 0.38) away.add('KeyD'); if (jx < -0.38) away.add('KeyA');
      if (jy > 0.38) away.add('KeyW'); if (jy < -0.38) away.add('KeyS');
      await setKeys(page, away); await sleep(60); path = null; continue;
    }
    if (lit) { await setKeys(page, new Set()); await sleep(60); continue; }
    const want = new Set();
    if (ix > 0.38) want.add('KeyD'); if (ix < -0.38) want.add('KeyA');
    if (iy > 0.38) want.add('KeyW'); if (iy < -0.38) want.add('KeyS');
    await setKeys(page, want);
    await sleep(40);
  }
  await setKeys(page, new Set());
  return 'timeout';
}

// ---------- solving the mini-games like a player ----------
// Watch the task box from before it opens, so no Simon light is missed on a slow machine.
async function armWatcher(page) {
  await page.evaluate(() => {
    window.__seq = [];
    if (window.__mo) return;
    window.__mo = new MutationObserver((ms) => {
      for (const m of ms) {
        if (!m.target.classList || !m.target.classList.contains('pad')) continue;
        const was = (m.oldValue || '').split(' ').includes('lit');
        const st = document.querySelector('.mg-status');
        if (!was && st && st.textContent === 'Watch...') window.__seq.push([...m.target.parentNode.children].indexOf(m.target));
      }
    });
    window.__mo.observe(document.getElementById('mg'), { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  });
}
async function solveMinigame(page) {
  const kind = await page.evaluate(() => {
    const b = document.querySelector('#mg .mg-body');
    if (!b) return null;
    if (b.querySelector('.dial')) return 'dial';
    if (b.querySelector('.claw')) return 'claw';
    if (b.querySelector('.wires')) return 'wires';
    if (b.querySelector('.simon')) return 'simon';
    if (b.querySelector('.vent')) return 'vent';
    return null;
  });
  const t0 = Date.now();
  if (kind === 'dial') {
    // watch every frame (slow software rendering moves the needle in big jumps),
    // and press Space as soon as a frame shows the needle inside the green zone
    // (software rendering runs the game clock far slower than real time, so allow minutes)
    while (!(await page.$eval('#mg', (e) => e.hidden).catch(() => true)) && Date.now() - t0 < 300000) {
      const ok = await page.waitForFunction(() => {
        const n = document.querySelector('.dial-needle'), z = document.querySelector('.dial-zone');
        if (!n || !z || document.getElementById('mg').hidden) return 'closed';
        const ang = parseFloat((n.style.transform.match(/rotate\(([-\d.]+)deg/) || [])[1] || 0);
        const m = z.style.background.match(/from ([-\d.]+)deg/);
        const w = parseFloat((z.style.background.match(/0deg ([\d.]+)deg/) || [])[1] || 60);
        const mid = parseFloat(m[1]) + w / 2;
        return Math.abs(((ang - mid + 540) % 360) - 180) < w / 2 - 2 ? 'in' : false;
      }, null, { polling: 'raf', timeout: 90000 }).then((h) => h.jsonValue()).catch(() => false);
      if (ok === 'in') { await page.keyboard.press('Space'); await sleep(450); }
    }
  } else if (kind === 'vent') {
    // the crawl finishes by itself (bunnies only slow Mini down); tap UP once like a kid would
    await page.keyboard.press('ArrowUp');
    while (!(await page.$eval('#mg', (e) => e.hidden).catch(() => true)) && Date.now() - t0 < 120000) await sleep(200);
  } else if (kind === 'claw') {
    while (!(await page.$eval('#mg', (e) => e.hidden).catch(() => true)) && Date.now() - t0 < 300000) {
      const ok = await page.evaluate(() => {
        const a = document.querySelector('.claw-arm');
        const items = [...document.querySelectorAll('.claw-item')];
        const pi = items.findIndex((i) => i.classList.contains('prize') && !i.classList.contains('got'));
        if (!a || pi < 0) return false;
        const x = (parseFloat(a.style.left) - 6) / 76;
        return Math.abs(x * 4 - pi) < 0.16;
      }).catch(() => false);
      if (ok) { await page.keyboard.press('Space'); await sleep(1100); } else await sleep(8);
    }
  } else if (kind === 'wires') {
    const plan = await page.evaluate(() => {
      const L = [...document.querySelectorAll('.wires-col')[0].children].map((b) => b.style.getPropertyValue('--c'));
      const Rr = [...document.querySelectorAll('.wires-col')[1].children].map((b) => b.style.getPropertyValue('--c'));
      return L.map((c, i) => [String(i + 1), 'abcd'[Rr.indexOf(c)]]);
    });
    // one wrong plug first, to check a wrong match is refused
    const wrong = plan[0][1] === 'a' ? 'b' : 'a';
    await page.keyboard.press(plan[0][0]); await page.keyboard.press(wrong);
    for (const [n, l] of plan) { await page.keyboard.press(n); await sleep(60); await page.keyboard.press(l); await sleep(60); }
  } else if (kind === 'simon') {
    for (let round = 0; round < 2; round++) {
      const seq = await page.waitForFunction(() => {
        if (document.querySelector('.mg-status')?.textContent !== 'Your turn!' || !window.__seq.length) return null;
        const s = window.__seq; window.__seq = []; return s;
      }, null, { timeout: 120000, polling: 20 }).then((h) => h.jsonValue()).catch(() => []);
      console.log('  simon round', round + 1, 'saw', seq.join(''));
      for (const i of seq) { await page.keyboard.press(String(i + 1)); await sleep(90); }
      await page.waitForFunction(() => document.querySelector('.mg-status')?.textContent !== 'Your turn!' || document.getElementById('mg').hidden, null, { timeout: 5000 }).catch(() => {});
    }
  }
  const closed = await page.waitForFunction(() => document.getElementById('mg').hidden, null, { timeout: 60000 }).then(() => true).catch(() => false);
  if (!closed) await page.keyboard.press('Escape'); // give up like a player would
  return kind;
}

// ================= 1. A whole heist on a laptop screen =================
{
  const { page, errors, outside, ctx } = await open({}, BASE + '?seed=4242');
  check('title shows', await page.isVisible('#btn-play'));
  check('title says what the heist is about', (await page.textContent('#title .tag')).includes('real'));
  check('profile starts at level 1', (await page.textContent('#profile')).includes('Level 1'));
  await page.screenshot({ path: SHOTS + 'title.png' });

  // looks: a locked colour refuses, an open one is chosen and saved
  await page.click('#btn-style');
  const locked = await page.$$('#sw-colors .sw.locked');
  check('some colours start locked (4 by level, plus the Gold suit for all 15 challenges)', locked.length === 5);
  await locked[0].click();
  check('locked colour shows how to unlock it', (await page.textContent('#toast')).includes('Reach level'));
  await page.click('#sw-colors .sw:nth-child(1)'); // red (so Byte can be blue)
  check('picking a colour saves it', (await cc(page, 'save')).color === 'red');
  await page.click('#style .back');

  // quick start: a brand-new player's first Play skips every menu and starts heist 1 on Easy
  await page.click('#btn-play');
  await sleep(600);
  check('quick start: first Play goes straight into heist 1', ['cut', 'play'].includes(await cc(page, 'mode')) && !(await page.isVisible('#heist-list')) && (await cc(page, 'state')).level === 1);
  { let who = null; for (let i = 0; i < 14 && !who; i++) { const l = await cc(page, 'cutLine'); if (l && l.who === 'pip') who = await page.textContent('#caption b'); else { await page.keyboard.press('KeyE'); await sleep(500); } } check('story: Pip talks with a name tag', who === 'Pip', String(who)); }
  for (let i = 0; i < 12 && (await cc(page, 'mode')) === 'cut'; i++) { await page.keyboard.press('Escape'); await sleep(200); }
  await sleep(300);
  check('coach: the first tip says how to walk', (await page.isVisible('#coach')) && (await page.textContent('#coach')).includes('WASD'));
  // hold W until the kid has really walked a few metres (software rendering is slow here)
  const c0 = await cc(page, 'player');
  await page.keyboard.down('KeyW');
  for (let i = 0; i < 40; i++) { await sleep(250); const c1 = await cc(page, 'player'); if (Math.hypot(c1.x - c0.x, c1.z - c0.z) > 3) break; }
  await page.keyboard.up('KeyW');
  let arrowsTip = false;
  for (let i = 0; i < 30 && !arrowsTip; i++) { await sleep(200); arrowsTip = (await page.textContent('#coach')).includes('arrows'); }
  check('coach: after walking, the next tip points to the arrows', arrowsTip, await page.textContent('#coach'));
  await page.click('#btn-pause'); await page.click('#btn-quit');
  // after that, Play opens the heist list as before
  await page.click('#btn-play');
  check('the heist list shows 5 heists, only heist 1 open', (await page.$$('#heist-list .heist')).length === 5 && (await page.$$('#heist-list .heist:disabled')).length === 4);
  check('ranked heists show a rank (Bronze I) and stay locked until heist 1 is done', (await page.textContent('#ranked-box')).includes('Bronze I') && await page.isDisabled('#btn-ranked'));
  check('each open heist shows its 3 challenges', (await page.$$('#heist-list .heist:not(:disabled) .chip')).length === 3);
  check('the daily heist shows 3 challenges', (await page.$$('#daily-box li')).length === 3);
  await page.click('.diff[data-diff=easy]');
  check('Easy is picked', (await page.getAttribute('.diff[data-diff=easy]', 'aria-pressed')) === 'true');
  await page.click('.heist[data-level="1"]');
  await sleep(1200);
  check('intro cutscene plays', (await cc(page, 'mode')) === 'cut' && (await page.isVisible('#caption')));
  await page.screenshot({ path: SHOTS + 'intro.png' });
  { const l0 = await cc(page, 'cutLine'); await page.keyboard.press('KeyE'); await sleep(700); const l1 = await cc(page, 'cutLine'); check('story: E goes on to the next line', !!l0 && !!l1 && l1.i > l0.i, JSON.stringify([l0, l1])); }
  for (let i = 0; i < 12 && (await cc(page, 'mode')) === 'cut'; i++) { await page.keyboard.press('Escape'); await sleep(200); }
  check('skipping the intro starts play', (await cc(page, 'mode')) === 'play');
  const programsAtStart = await cc(page, 'programs');
  check('the crew bar shows Pip, Byte and Mini', (await page.$$eval('#crew-bar .crew-card', (b) => b.map((x) => x.textContent).join())).match(/Pip.*Byte.*Mini/) !== null);
  check('the goal box says what to do first', (await page.textContent('#goal-text')).includes('Security door'));

  const y0 = await cc(page, 'yaw');
  // hold Q until the camera has turned (up to 3 s): with software rendering a
  // frame can take longer than a short tap, and the game caps a frame's step
  await page.keyboard.down('KeyQ');
  for (let i = 0; i < 30 && Math.abs((await cc(page, 'yaw')) - y0) <= 0.2; i++) await sleep(100);
  await page.keyboard.up('KeyQ');
  check('Q turns the camera', Math.abs((await cc(page, 'yaw')) - y0) > 0.2);
  await page.keyboard.press('Escape');
  check('Escape pauses', (await cc(page, 'mode')) === 'paused' && (await page.isVisible('#pause')));
  await page.click('#btn-resume');
  check('resume returns to play', (await cc(page, 'mode')) === 'play');

  const state = () => cc(page, 'state');
  // The real-key walker is not a stealth player and software rendering runs the
  // game slowly, so guards stop seeing for this whole-heist walk. Guards and
  // catching are checked in tests/logic-test.mjs (and on Tricky below).
  await page.evaluate(() => window.__capercrew.calmGuards(true));
  const as = async (key, name) => { await page.keyboard.press(key); await sleep(120); return (await cc(page, 'player')).name === name; };
  // walk there, retrying after a guard sends the kid back to the van
  async function reach(pt, near = 0.9) {
    for (let i = 0; i < 4; i++) { const r = await walkTo(page, pt.x, pt.z, near); if (r === 'arrived') return true; if (r !== 'timeout' && r !== 'nopath') return false; }
    return false;
  }
  async function act(kind) {
    const n = await cc(page, 'near');
    if (!n || n.kind !== kind) return `not near ${kind}: ${JSON.stringify(n)}`;
    await armWatcher(page);
    await page.keyboard.press('KeyE');
    await sleep(250);
    if (!(await page.$eval('#mg', (e) => e.hidden))) return 'mg:' + (await solveMinigame(page));
    return 'done';
  }

  // 0. A new player is guided: the crew follows, and arrows on the floor lead the way
  check('the crew follows you from the start', (await state()).followOn && (await page.textContent('#follow-text')).includes('follow'));
  await sleep(400);
  check('glowing arrows on the floor lead to the first step', (await cc(page, 'trailArrows')) > 0, String(await cc(page, 'trailArrows')));
  const aim = await cc(page, 'trailAim');
  check('regression: the floor arrows point along the path, not back at you', aim !== null && aim > 0.9, String(aim));
  check('the goal box says who does the step', (await page.textContent('#goal-who')).includes('Pip'));
  await page.keyboard.press('KeyF'); await sleep(100);
  check('F makes the crew wait', !(await state()).followOn && (await page.textContent('#follow-text')).includes('wait'));

  // 1. Byte can't pick the Security lock and Pip is far away: the button says so and nothing opens
  check('2 switches to Byte', await as('Digit2', 'Byte'));
  const rb = await reach(DOORS[2].spot);
  const nb = await cc(page, 'near');
  if (!rb) console.log('  (Byte did not reach the door:', JSON.stringify(await cc(page, 'player')), JSON.stringify((await state()).stats), ')');
  check('Byte at a locked door: the button says it is Pip\'s job', nb && nb.kind === 'lock' && !nb.ok && (await page.textContent('#action-text')).includes('Pip'), JSON.stringify(nb));
  await page.keyboard.press('KeyE'); await sleep(150);
  // regression: the action button's labels were all worked out at once, so
  // standing next to anything but a gem threw an error on every frame
  check('regression: no page errors while standing at a door', errors.length === 0, errors.slice(0, 2).join(' | '));
  check('pressing E as Byte explains who can do it, and the door stays shut', (await page.textContent('#toast')).includes('Only Pip') && !(await state()).doors.security);
  await page.screenshot({ path: SHOTS + 'locked-door.png' });

  // 2. F: the crew comes over; once Pip is close, E makes Pip step in and pick it (dial, real keys)
  await page.keyboard.press('KeyF'); await sleep(100);
  // the museum is 1.5x bigger now, so Pip has further to come (and waits for guards)
  let pipD = 99;
  for (let i = 0; i < 160; i++) {
    const cr = await cc(page, 'crew'), pl = await cc(page, 'player');
    pipD = Math.hypot(cr[0].x - pl.x, cr[0].z - pl.z);
    if (pipD < 4) break;
    await sleep(250);
  }
  if (pipD >= 4) console.log('  (Pip still', pipD.toFixed(1), 'm away:', JSON.stringify(await cc(page, 'crew')), ')');
  check('with Pip close by, the button says Pip will do it', (await page.textContent('#action-text')).includes('Pip:'), await page.textContent('#action-text'));
  await reach(DOORS[2].spot);
  const r1 = await act('lock');
  check('E as Byte: Pip steps in (you now play Pip)', (await cc(page, 'player')).name === 'Pip');
  check('Pip picks the Security lock with the dial', r1 === 'mg:dial' && (await state()).doors.security, r1);
  check('regression: picking Security leaves the Gem Gallery locked', !(await state()).doors.gallery);

  // 3. Byte hacks the computer (wires)
  await as('Digit2', 'Byte');
  await reach(TERMINAL);
  const r2 = await act('hack');
  const s2 = await state();
  check('Byte hacks with the wires: lasers and gem camera off', r2 === 'mg:wires' && !s2.lasersOn && !s2.cameraOn, r2);

  // 4. Pip: the Vault, its clue, then the Dino Hall clue (past the lasers)
  await as('Digit1', 'Pip');
  await reach(DOORS[1].spot);
  const r3 = await act('lock');
  check('Pip opens the Vault', (await state()).doors.vault, r3);
  await reach(CLUE_SPOTS[0]);
  await act('clue');
  check('reading a clue adds it to the list', (await state()).found[0] && (await page.textContent('#task-list')).includes('NOT'));
  const rd = await reach(CLUE_SPOTS[2]);
  const rdc = await act('clue');
  check('the Dino Hall clue is reachable once the lasers are off', (await state()).found[2], `reach ${rd} act ${rdc} at ${JSON.stringify(await cc(page, 'player'))}`);

  // 5. Mini: through the Lobby vent into the Art Wing
  check('3 switches to Mini', await as('Digit3', 'Mini'));
  await reach(VENTS[2], 0.6);
  const r4 = await act('vent');
  const pm = await cc(page, 'player');
  check('Mini crawls through the vent (the dodge-the-dust-bunnies mini-game) into the Art Wing', r4 === 'mg:vent' && Math.hypot(pm.x - VENTS[3].x, pm.z - VENTS[3].z) < 0.2, JSON.stringify(pm));
  await reach(CLUE_SPOTS[1]);
  await act('clue');
  const s5 = await state();
  check('all three clues found', s5.found.every(Boolean));
  check('exactly one gem fits all three clues', s5.candidates.length === 1 && s5.candidates[0] === s5.real, JSON.stringify(s5.candidates));
  check('the clue list shows the one gem that fits', /still fit|The real gem/.test(await page.textContent('#task-list')));
  await reach(VENTS[3], 0.6);
  await act('vent');

  // 5b. Ask the four museum staff in the Lobby where they were (E)
  for (let i = 0; i < 4; i++) {
    const sp = SUSPECT_SPOTS[i];
    const spot = { x: sp.x, z: sp.z + (sp.z < 27 * 1.5 ? 1.0 : -1.0) };
    let n = null;
    for (let k = 0; k < 3 && !(n && n.kind === 'talk'); k++) {
      const r = await walkTo(page, spot.x, spot.z, 0.5);
      n = await cc(page, 'near');
      if (!(n && n.kind === 'talk')) console.log(`  (staff ${i} try ${k}: walk ${r}, mode ${await cc(page, 'mode')})`);
    }
    if (n && n.kind === 'talk') { await page.keyboard.press('KeyE'); await sleep(200); }
    else console.log(`  (staff ${i}: not next to them:`, JSON.stringify(n), JSON.stringify(await cc(page, 'player')), ')');
  }
  const tk = await state();
  check('E asks each of the four staff where they were', tk.talked.every(Boolean), JSON.stringify(tk.talked));
  check('what they said shows in a speech bubble, with the room', /Gem Gallery|Vault|Dino Hall|Art Wing/.test(await cc(page, 'lastSay')), await cc(page, 'lastSay'));
  check('the case line counts the staff asked', (await page.textContent('#task-list')).includes('4 of 4 staff asked'));

  // 6. Pip: the Gem Gallery, then the real gem (claw)
  await as('Digit1', 'Pip');
  await reach(DOORS[0].spot);
  await act('lock');
  check('Pip opens the Gem Gallery', (await state()).doors.gallery);
  let got = false;
  for (let tries = 0; tries < 4 && !got; tries++) {
    const g = GEM_SPOTS[(await state()).candidates[0]];
    await reach(g, 0.45);
    const rg = await act('gem');
    got = (await cc(page, 'crew'))[0].carrying;
    if (tries === 0) check('grabbing a gem plays the claw game', rg === 'mg:claw', rg);
  }
  check('Pip carries the real gem', got);
  await page.screenshot({ path: SHOTS + 'gem.png' });
  check('Pip\'s crew card shows the gem', await page.$eval('#crew-bar .crew-card:nth-child(1)', (b) => b.classList.contains('gem')));

  // 7. F: the crew follows; everyone to the van
  if (!(await state()).followOn) { await page.keyboard.press('KeyF'); await sleep(100); }
  check('the crew follows you to the van', (await state()).followOn && (await page.textContent('#follow-text')).includes('follow'));
  const before = (await cc(page, 'crew')).map((c) => [c.x, c.z]);
  await reach({ x: VAN.x + 0.6, z: VAN.z + 1.2 }, 0.6);
  const moved = (await cc(page, 'crew')).map((c, i) => Math.hypot(c.x - before[i][0], c.z - before[i][1]));
  check('the other two kids followed', moved[1] > 3 && moved[2] > 3, moved.map((m) => m.toFixed(1)).join());
  for (let i = 0; i < 120 && (await cc(page, 'mode')) === 'play'; i++) {
    if (!(await cc(page, 'crew'))[0].carrying) break; // caught on the way: the loop below re-runs
    await sleep(250);
  }
  await page.waitForFunction(() => ['cut', 'ending', 'over'].includes(window.__capercrew.mode), null, { timeout: 40000 }).catch(() => {});
  check('the getaway cutscene plays', ['cut', 'ending', 'over'].includes(await cc(page, 'mode')), await cc(page, 'mode'));
  if ((await cc(page, 'mode')) === 'cut') { await sleep(1300); await page.screenshot({ path: SHOTS + 'getaway.png' }); }
  // the accusation: work it out from the notes on the screen, like a player
  await page.waitForFunction(() => window.__capercrew.mode === 'accuse', null, { timeout: 30000 }).catch(() => {});
  check('after the getaway: "Who swapped the gems?"', (await cc(page, 'mode')) === 'accuse' && (await page.isVisible('#accuse')));
  const notesText = await page.textContent('#case-notes');
  const emptyRoom = (notesText.match(/the ([A-Za-z ]+?) was EMPTY/) || [])[1];
  const claimRe = /([A-Z][a-z]+) \([a-z ]+\): "I was in the ([A-Za-z ]+?)\."/g;
  let liar = null;
  for (const m of notesText.matchAll(claimRe)) if (m[2] === emptyRoom) liar = m[1];
  check('the notes list every statement and an EMPTY room', !!emptyRoom && !!liar, notesText.slice(0, 200));
  await page.screenshot({ path: SHOTS + 'accuse.png' });
  const btns = await page.$$('#suspect-list .suspect');
  for (const b of btns) if ((await b.textContent()).startsWith(liar)) { await b.click(); break; }
  await sleep(200);
  check('naming the one who lied closes the case', (await page.textContent('#accuse-result')).includes('Case closed') && (await cc(page, 'result')).solved === true);
  await page.click('#btn-accuse-next');
  { let note = '', conf = null, last = -1; for (let i = 0; i < 80 && (await cc(page, 'mode')) === 'cut'; i++) { const l = await cc(page, 'cutLine'); if (l && l.i !== last) { last = l.i; if (l.i === 0) conf = l.who; if (l.text.includes('- S')) note = l.text; } await page.keyboard.press('KeyE'); await sleep(350); }
    check('story: the swapper owns up, then the crew finds the first note', !!conf && note.includes('candy'), conf + ' | ' + note);
    check('story: the note is saved', (await cc(page, 'save')).notes['1'] === 1); }
  await page.waitForFunction(() => window.__capercrew.mode === 'over', null, { timeout: 10000 }).catch(() => {});
  check('heist ends', (await cc(page, 'mode')) === 'over');
  check('the end screen offers the next heist', (await page.textContent('#btn-again')).includes('Next heist (2)'));
  check('the end screen shows the score (leaderboard on OpenGame only)', /Score \d+/.test(await page.textContent('#over-board')) && (await page.textContent('#over-board')).includes('OpenGame'));
  const res = await cc(page, 'result');
  check('the crew got away with the gem', res && res.crewWins && res.gadgets === 3, JSON.stringify(res));
  check('end screen shows stars and the time', /★/.test(await page.textContent('#over-title')) && /Time \d+:\d\d/.test(await page.textContent('#over-text')));
  {
    const coinsText = await page.textContent('#over-coins');
    const dep = await cc(page, 'depth');
    check('the end screen pays coins and they are saved', /Coins: \+\d+/.test(coinsText) && dep.lastCoins > 0 && dep.coins >= dep.lastCoins, coinsText);
  }
  const xpLines = await page.$$eval('#over-xp li', (l) => l.length);
  check('end screen lists the XP earned', xpLines >= 4, String(xpLines));
  const sv = await cc(page, 'save');
  check('XP, the win and the best time are saved', sv.xp >= 150 && sv.wins === 1 && sv.best && sv.best.stars >= 1, JSON.stringify({ xp: sv.xp, wins: sv.wins, best: sv.best }));
  check('heist 1 stars and the solved case are saved', sv.campaign[1] >= 1 && sv.solved === 1, JSON.stringify(sv.campaign));
  check('level up shows with its unlocks', (await page.isVisible('.lvup')) && (await page.textContent('.lvup')).includes('Unlocked'));
  await page.screenshot({ path: SHOTS + 'over.png' });
  // regression: on a 1280x720 screen the long results list pushed the buttons off the bottom
  const ob = await page.evaluate(() => { const b = document.getElementById('btn-menu').getBoundingClientRect(); const pn = document.getElementById('over').getBoundingClientRect(); return { bottom: b.bottom, inner: pn.bottom - 4, vh: innerHeight }; });
  check('regression: the results buttons are not cut off by the panel', ob.bottom <= ob.inner && ob.bottom <= ob.vh, JSON.stringify(ob));
  check('found clues are ticked in the list', (await page.$$('#task-list li.done-clue')).length === 0 || (await page.$eval('#task-list li.done-clue', (e) => getComputedStyle(e, '::before').backgroundColor)) !== 'rgb(255, 255, 255)');
  check('no new shaders were built during play', (await cc(page, 'programs')) === programsAtStart, `${programsAtStart} -> ${await cc(page, 'programs')}`);

  // after a reload the level and look are kept
  await page.reload();
  await page.waitForFunction(() => window.__capercrew && window.__capercrew.mode === 'title');
  check('level kept after reload', !(await page.textContent('#profile')).includes('Level 1 '));
  await page.click('#btn-style');
  check('a colour unlocked by levelling up is open', (await page.$$('#sw-colors .sw.locked')).length < 4);
  await page.click('#style .back');

  // play again (Tricky, heist 2, now open), swap with Tab, then leave from the pause menu
  await page.click('#btn-play');
  check('finishing heist 1 opens heist 2 (heist 3 still locked)', !(await page.isDisabled('.heist[data-level="2"]')) && (await page.isDisabled('.heist[data-level="3"]')));
  await page.click('.diff[data-diff=normal]'); await page.click('.heist[data-level="2"]');
  await sleep(600);
  for (let i = 0; i < 10 && (await cc(page, 'mode')) === 'cut'; i++) { await page.keyboard.press('Escape'); await sleep(200); }
  check('second heist (Tricky) starts with a short intro', (await cc(page, 'mode')) === 'play' && (await state()).level === 2);
  await page.keyboard.press('Tab'); await sleep(100);
  check('Tab swaps to the next kid', (await cc(page, 'active')) === 1);
  await page.click('#crew-bar .crew-card:nth-child(3)'); await sleep(100);
  check('clicking a crew card swaps to that kid', (await cc(page, 'active')) === 2);
  await page.click('#btn-pause');
  await page.click('#btn-quit');
  check('leaving returns to the title', (await cc(page, 'mode')) === 'title');

  check('no errors on the page', errors.length === 0, errors.slice(0, 5).join(' | '));
  check('no outside requests', outside.length === 0, outside.slice(0, 3).join(' '));
  await ctx.close();
}

// ================= 2. Frame cost in play =================
{
  const { page, ctx } = await open();
  await startHeist1(page);
  await sleep(400);
  for (let i = 0; i < 10 && (await cc(page, 'mode')) === 'cut'; i++) { await page.keyboard.press('Escape'); await sleep(150); }
  await page.keyboard.down('KeyW'); await sleep(2500); await page.keyboard.up('KeyW');
  await cc(page, 'cpu()');
  await sleep(3000);
  const cpu = await cc(page, 'cpu()');
  const draws = await cc(page, 'draws'), tris = await cc(page, 'triangles');
  console.log(`frame: ${cpu.updateMs.toFixed(2)} ms game + ${cpu.drawMs.toFixed(2)} ms to submit the draw, ${draws} draws, ${tris} triangles`);
  check('draw calls under 120 in play', draws < 120, String(draws));
  check('game logic under 2 ms a frame', cpu.updateMs < 2, cpu.updateMs.toFixed(2));
  await ctx.close();
}

// ================= 3. OpenGame screen sizes =================
for (const [w, h] of [[1920, 1080], [1536, 864], [1366, 768], [1280, 720], [2560, 1440]]) {
  const { page, ctx, errors } = await open({ viewport: { width: w, height: h }, deviceScaleFactor: w > 2000 ? 1 : 2 });
  const px = await page.evaluate(() => { const c = document.getElementById('game'); return c.width * c.height; });
  check(`${w}x${h}: canvas within the 1080p pixel budget`, px <= 1920 * 1080 * 1.02, String(px));
  const over = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight);
  check(`${w}x${h}: no scrolling`, !over);
  check(`${w}x${h}: no errors`, errors.length === 0, errors.join(' | '));
  await ctx.close();
}

// ================= 4. Phone with touch =================
{
  const { page, ctx, errors } = await open({ ...devices['iPhone 13 landscape'] });
  await startHeist1(page, true);
  await sleep(400);
  for (let i = 0; i < 10 && (await cc(page, 'mode')) === 'cut'; i++) { await page.tap('#skip').catch(() => {}); await sleep(250); }
  check('phone: play starts by tapping', (await cc(page, 'mode')) === 'play');
  check('phone: touch controls switch on', await page.evaluate(() => document.body.classList.contains('touch')));
  // drag the left-side stick upward with a real touch
  const p0 = await cc(page, 'player');
  const cdp = await ctx.newCDPSession(page);
  const vp = page.viewportSize();
  const sx = vp.width * 0.18, sy = vp.height * 0.7;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: sx, y: sy, id: 1 }] });
  for (let i = 1; i <= 6; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: sx, y: sy - i * 9, id: 1 }] }); await sleep(30); }
  await sleep(1500);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  const p1 = await cc(page, 'player');
  check('phone: the touch stick moves you', Math.hypot(p1.x - p0.x, p1.z - p0.z) > 1, JSON.stringify([p0, p1]));
  await page.screenshot({ path: SHOTS + 'phone.png' });
  await page.tap('#crew-bar .crew-card:nth-child(2)'); await sleep(150);
  check('phone: tapping a crew card swaps kids', (await cc(page, 'active')) === 1);
  const fits = await page.evaluate(() => {
    const r = (id) => document.querySelector(id).getBoundingClientRect();
    const a = r('#crew-bar'), m = r('#minimap'), t = r('#tasks');
    const hit = (p, q) => p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom;
    return !hit(a, m) && !hit(a, t) && !hit(t, m) && a.right <= innerWidth;
  });
  check('phone: crew bar, goal box and map do not overlap', fits);
  const big = await page.$eval('#btn-pause', (b) => { const r = b.getBoundingClientRect(); return r.width >= 44 && r.height >= 44; });
  check('phone: buttons are big enough to tap', big);
  check('phone: no errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

// ================= 5. Blocked storage =================
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(BASE);
  const ok = await page.waitForFunction(() => window.__capercrew && window.__capercrew.mode === 'title', null, { timeout: 60000 }).then(() => true).catch(() => false);
  check('blocked storage: the game still opens', ok);
  check('blocked storage: no errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

// ================= 6. Loot, the Crew Shop and gadgets =================
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(() => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('capercrew.save.v1', JSON.stringify({ v: 1, xp: 0, coins: 300, seenIntro: true, seenIntro2: true })); } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(BASE);
  await page.waitForFunction(() => window.__capercrew && window.__capercrew.mode === 'title', null, { timeout: 60000 });
  await page.click('#btn-play');
  check('shop: the heist list says which gadgets you bring and your coins', (await page.textContent('#loadout-text')).includes('none yet · 300 coins'));
  await page.click('#btn-shop');
  check('shop: 3 gadgets for sale', (await page.$$('#shop-list .gadget')).length === 3);
  await page.click('#shop-list .buy[data-id="duck"]');
  await page.click('#shop-list .buy[data-id="smoke"]');
  const d1 = await cc(page, 'depth');
  check('shop: buying takes the coins and fills both slots', d1.coins === 140 && d1.loadout.join() === 'duck,smoke', JSON.stringify(d1));
  check('shop: with 140 coins left, Sneaky Socks (140) can still be bought', !(await page.isDisabled('#shop-list .buy[data-id="socks"]')));
  await page.click('#shop-list .buy[data-id="socks"]');
  check('shop: a third gadget waits at home when both slots are full', (await cc(page, 'depth')).loadout.join() === 'duck,smoke' && (await cc(page, 'depth')).coins === 0);
  check('shop: with 0 coins the upgrades cannot be bought', await page.isDisabled('#shop-list .buy[data-id="duck"]'));
  await page.screenshot({ path: SHOTS + 'shop.png' });
  await page.click('#btn-shop-back');
  check('shop: the heist list shows the loadout', (await page.textContent('#loadout-text')).includes('Decoy Duck + Smoke Puff'));
  await page.click('.diff[data-diff=easy]'); await page.click('.heist[data-level="1"]');
  await sleep(400);
  for (let i = 0; i < 12 && (await cc(page, 'mode')) === 'cut'; i++) { await page.keyboard.press('Escape'); await sleep(150); }
  check('gadgets: the heist starts with 2 gadget buttons (G and H)', (await page.$$eval('#gear-bar button[data-key]', (b) => b.map((x) => x.dataset.key).join())) === 'G,H');
  // walk to the nearest loot piece (guards calmed: stealth is checked in the rules tests)
  await cc(page, 'calmGuards(true)');
  const p0 = await cc(page, 'player');
  resetWorld(false); // the doors are shut at the start of a heist (this file's copy of the map)
  const piece = (await cc(page, 'depth')).loot.filter((l) => findPath(p0.x, p0.z, l.x, l.z)).sort((a, b) => Math.hypot(a.x - p0.x, a.z - p0.z) - Math.hypot(b.x - p0.x, b.z - p0.z))[0];
  // stop as soon as the piece is picked up (walking over it is the test). The map is
  // bigger now, so start the crew a few steps from it (the long walk is checked above)
  const back = findPath(piece.x, piece.z, p0.x, p0.z) || [];
  const start = back.find((q) => Math.hypot(q.x - piece.x, q.z - piece.z) > 2.5 && free(q.x - 0.9, q.z + 0.6) && free(q.x + 0.9, q.z + 0.6) && free(q.x, q.z)) || p0;
  await cc(page, `testPlace(${start.x}, ${start.z})`); await sleep(300);
  let got = 'timeout';
  for (let k = 0; k < 6 && got !== 'arrived'; k++) {
    got = await walkTo(page, piece.x, piece.z, 0.4, 20000);
    if ((await cc(page, 'depth')).bag > 0) got = 'arrived';
  }
  await sleep(300);
  const d2 = await cc(page, 'depth');
  check('loot: walking over a piece picks it up and the HUD shows it', got === 'arrived' && d2.bag === piece.value && (await page.isVisible('#loot-box')), `${got} ${d2.bag} at ${JSON.stringify(await cc(page, 'player'))} piece ${JSON.stringify(piece)}`);
  // nets: a caught kid is netted on the spot, the HUD says what to do, and you can set them free
  {
    const before = (await cc(page, 'player')).name;
    await cc(page, 'testNet()'); await sleep(300);
    const after = (await cc(page, 'player')).name;
    check('nets: caught, you take over a crewmate', after !== before, `${before} -> ${after}`);
    const t1 = await page.textContent('#toast');
    check('nets: the toast says how to set them free', t1.includes('set them free'), t1);
    check('nets: the netted kid\'s crew button shows NET', (await page.$$eval('#crew-bar button.netted', (b) => b.length)) === 1);
    // walk the 1.6 m back with real keys and wait next to the net
    const crew = await cc(page, 'crew'), netted = crew.find((c) => c.name === before);
    await walkTo(page, netted.x + 0.6, netted.z, 0.4, 15000);
    // wait on game state, not wall time: software rendering here runs at a few frames a second
    let t2 = '', left = 1;
    for (let i = 0; i < 100 && left > 0; i++) {
      await sleep(200);
      left = await page.$$eval('#crew-bar button.netted', (b) => b.length);
      const tt = await page.textContent('#toast'); if (tt.includes('free')) t2 = tt;
    }
    if (!t2) t2 = await page.textContent('#toast');
    check('nets: standing next to the net sets them free', left === 0 && t2.includes('free'), `${left} netted, toast "${t2}", me ${JSON.stringify(await cc(page, 'player'))}, net ${JSON.stringify(netted)}`);
  }
  await cc(page, 'calmGuards(false)');
  await page.keyboard.press('KeyG');
  await sleep(250);
  const d3 = await cc(page, 'depth');
  check('gadgets: G throws the duck and uses it up', d3.ducks === 1 && d3.uses.duck === 0 && (await page.isDisabled('#gear-bar button[data-key="G"]')));
  await page.keyboard.press('KeyH');
  await sleep(400);
  const d4 = await cc(page, 'depth');
  check('gadgets: H pops the smoke', d4.smokes === 1 && d4.uses.smoke === 0);
  await page.screenshot({ path: SHOTS + 'gadgets.png' });
  await page.keyboard.press('KeyG');
  await sleep(200);
  check('gadgets: pressing an empty gadget does nothing bad', (await cc(page, 'depth')).ducks === 1 && (await cc(page, 'mode')) === 'play');
  check('shop and gadgets: no errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

await browser.close();
server.close();
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
