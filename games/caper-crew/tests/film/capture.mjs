// Records the game frame by frame (fixed 1/30 s steps) as JPEGs for a video.
// node tests/film/capture.mjs <outDir> <mode: probe|full> [level] [seconds]
import http from 'node:http';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const req = createRequire(import.meta.url);
let pw; try { pw = req('playwright'); } catch { pw = req(execSync('npm root -g').toString().trim() + '/playwright'); }
const { chromium } = pw;
const [outDir, mode = 'probe', level = '1', secs = '200'] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const root = 'tests/film/out';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer((q, r) => {
  const f = join(root, (q.url.split('?')[0] === '/' ? '/index.html' : q.url.split('?')[0]));
  try { r.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); } catch { r.writeHead(404); r.end(); }
}).listen(8795);
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
await page.goto('http://localhost:8795/');
const cc = (expr) => page.evaluate((e) => { const c = window.__capercrew; return Function('c', 'with (c) return ' + e)(c); }, expr);
const tick = (n = 1) => page.evaluate((n) => { for (let i = 0; i < n; i++) window.__capercrew.filmTick(1 / 30); }, n);
await page.waitForFunction(() => window.__capercrew && window.__capercrew.mode === 'title', null, { timeout: 120000 });
let fr = 0; const log = [];
const shot = async () => { await page.screenshot({ path: `${outDir}/f${String(fr++).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 90 }); };
// title screen for a moment
for (let i = 0; i < 45; i++) { await tick(); if (mode !== 'intro') await shot(); }
await page.click('#btn-play'); await tick(2);
await page.click(`.diff[data-diff=easy]`); await tick(2);
await page.click(`.heist[data-level="${level}"]`);
const t0 = Date.now();
// the intro cutscene, then play
const cutMax = mode === 'intro' ? 30 * 30 : 30 * 12;
for (let i = 0; i < cutMax && (await cc('mode')) === 'cut'; i++) { await tick(); if (mode !== 'intro' || i % 20 === 10) await shot(); }
if (mode === 'intro') { console.log('intro frames', fr, 'errors', errs.length); await browser.close(); server.close(); process.exit(0); }
if ((await cc('mode')) === 'cut') { await page.keyboard.press('Escape'); await tick(3); }
await page.evaluate(() => { const c = window.__capercrew; const think = window.__ccBot(c.app.h, true, { gadgets: true }); c.filmDrive(() => think()); });
if (mode === 'end') {
  // play the heist fast without pictures, then film only the ending
  for (let i = 0; i < 30 * +secs && (await cc('mode')) === 'play'; i += 30) await tick(30);
  // CSS animations (banner, stars) run on the wall clock: slow them to game time
  const cdp = await page.context().newCDPSession(page); await cdp.send('Animation.enable');
  await cdp.send('Animation.setPlaybackRate', { playbackRate: +(process.env.ANIM_RATE || 0.045) });
  const t1 = Date.now();
  for (let k = 0; k < 330; k++) { await tick(); await shot(); }
  console.log('end mode', await cc('mode'), 'frames', fr, 'secs per frame', ((Date.now() - t1) / 1000 / 330).toFixed(2), 'errors', errs.length, errs.slice(0, 3));
  await browser.close(); server.close(); process.exit(0);
}
const max = mode === 'probe' ? 30 : 30 * +secs;
for (let i = 0; i < max; i++) {
  await tick(); await shot();
  if (i % 30 === 0) {
    const s = await page.evaluate(() => { const c = window.__capercrew, h = c.app.h; return { mode: c.mode, phase: h && h.phase, t: h && Math.round(h.time), chase: h && h.guards.some((g) => g.state === 'chase'), notice: h && h.guards.some((g) => g.state === 'notice'), net: h && h.chars.some((k) => k.nabbed > 0), carrier: !!(h && h.carrier), clues: h && h.found && h.found.length }; });
    log.push({ f: fr, ...s }); if (s.mode !== 'play') { for (let k = 0; k < 90; k++) { await tick(); await shot(); } break; }
  }
}
writeFileSync(`${outDir}/log.json`, JSON.stringify(log));
console.log('frames', fr, 'secs per frame', ((Date.now() - t0) / 1000 / fr).toFixed(2), 'errors', errs.length, errs.slice(0, 3));
await browser.close(); server.close();
