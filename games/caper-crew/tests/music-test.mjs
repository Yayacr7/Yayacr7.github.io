// Checks the heist music in a real browser: sneak music in a heist, chase music
// while a guard runs after you, silent when paused, and the setting turns it off.
import http from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const pw = require(require.resolve('playwright', { paths: [process.cwd(), '/usr/lib/node_modules', '/usr/local/lib/node_modules'] }));
const ROOT = new URL('../dist/', import.meta.url).pathname;
const PORT = +(process.argv[2] || 8795);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.txt': 'text/plain' };
const server = http.createServer((q, r) => {
  const f = join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(ROOT) || !existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f));
}).listen(PORT);
let pass = 0, fail = 0;
const check = (n, ok, x = '') => { if (ok) { pass++; console.log('ok  ', n); } else { fail++; console.log('FAIL', n, x); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
const errors = []; page.on('pageerror', (e) => errors.push(e.message));
await page.goto(`http://localhost:${PORT}/index.html`);
await page.waitForFunction(() => window.__capercrew && window.__capercrew.mode === 'title', null, { timeout: 60000 });
const cc = (e) => page.evaluate(`window.__capercrew.${e}`);
check('no music on the title screen', (await cc('music')) === 'off');
await page.click('#btn-play'); await sleep(300);
// a brand-new player's first Play starts heist 1 by itself; otherwise pick it from the list
if (await page.isVisible('#heist-list')) { await page.click('.diff[data-diff=easy]'); await page.click('.heist[data-level="1"]'); }
await sleep(1200);
for (let i = 0; i < 12 && (await cc('mode')) === 'cut'; i++) { await page.keyboard.press('Escape'); await sleep(200); }
check('in the heist', (await cc('mode')) === 'play');
await sleep(400);
check('sneak music plays during the heist', (await cc('music')) === 'sneak', await cc('music'));
await page.evaluate(() => window.__capercrew.testChase());
await sleep(300);
check('chase music when a guard runs after you', (await cc('music')) === 'chase', await cc('music'));
await page.waitForFunction(() => !window.__capercrew.guards.list.some((g) => g.state === 'chase'), null, { timeout: 30000 }).catch(() => {});
await sleep(300);
check('back to sneak music after the chase ends', (await cc('music')) === 'sneak', await cc('music'));
await page.keyboard.press('Escape'); await sleep(200);
check('music stops while paused', (await cc('mode')) === 'paused' && (await cc('music')) === 'off');
await page.click('#btn-settings').catch(() => {});
const box = await page.$('#set-music');
if (box) { await page.evaluate(() => { const b = document.getElementById('set-music'); b.checked = false; b.dispatchEvent(new Event('change')); }); }
check('the music setting exists', !!box);
await page.evaluate(() => { const r = document.getElementById('btn-resume'); r && r.click(); });
await sleep(400);
check('music stays off when turned off in Settings', (await cc('music')) === 'off', await cc('music'));
check('no errors', errors.length === 0, errors.join(' | '));
console.log(`${pass} passed, ${fail} failed`);
await browser.close(); server.close();
process.exit(fail ? 1 : 0);
