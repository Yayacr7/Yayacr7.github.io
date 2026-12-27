// Pictures of every story line. node tests/tools/story-shots.mjs <what> <outdir> [WxH] [touch]
// what: 1-5 (that heist's briefing, then its note scenes) or "ending"
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const [what, out, size = '1280x720', touch] = process.argv.slice(2); const [w, h] = size.split('x').map(Number);
const root = new URL('../../dist/', import.meta.url).pathname, T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const srv = http.createServer((q, r) => { let p = path.join(root, q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
await new Promise((r) => srv.on('listening', r));
const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!touch, isMobile: !!touch });
const camp = {}; for (let i = 1; i <= 5; i++) camp[i] = 1;
await ctx.addInitScript((c) => localStorage.setItem('capercrew.save.v1', JSON.stringify({ v: 1, xp: 0, plays: 1, seenIntro2: true, campaign: c, settings: { gfx: 'low', difficulty: 'normal' } })), camp);
const p = await ctx.newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message));
await p.goto(`http://localhost:${srv.address().port}/?seed=${70 + (+what || 0)}`); await p.waitForSelector('#title:not([hidden])', { timeout: 60000 });
const cc = (k) => p.evaluate((k) => window.__capercrew[k], k), n = what;
const lines = async (tag) => { let last = -1; for (let i = 0; i < 200; i++) { const l = await cc('cutLine'); if (!l) break; if (l.i !== last) { last = l.i; await p.waitForTimeout(900); await p.screenshot({ path: `${out}/${n}-${tag}${l.i}.png` }); console.log(n, tag + l.i, l.who || '-', '|', l.text); const cur = await cc('cutLine'); if (cur && cur.i === l.i) await p.keyboard.press('KeyE'); } await p.waitForTimeout(150); } };
await p.click('#btn-play'); if (what === '1') await p.screenshot({ path: `${out}/list.png` });
await p.click(`.heist[data-level="${what === 'ending' ? 5 : what}"]`); await p.waitForTimeout(500);
if (what === 'ending') { await p.keyboard.press('Escape'); await p.waitForTimeout(300); await p.evaluate(() => window.__capercrew.testStory('ending')); await lines('end'); await p.screenshot({ path: `${out}/ending-panel.png` }); }
else {
  await lines('brief'); await p.evaluate(() => { const c = window.__capercrew; c.calmGuards(); c.testClues(3); }); for (let i = 0; i < 150 && !(await cc('radio')); i++) await p.waitForTimeout(150); await p.waitForTimeout(400); await p.screenshot({ path: `${out}/${n}-radio.png` }); console.log(n, 'radio |', await cc('radio'));
  await p.evaluate(() => window.__capercrew.testWin()); await p.waitForTimeout(500); await p.keyboard.press('Escape'); await p.waitForSelector('#accuse:not([hidden])');
  await p.evaluate(() => { const list = document.querySelectorAll('.suspect'); list[0].click(); }); // may be wrong: the confession only plays when right
  console.log(n, 'case', (await cc('result')).solved); await p.click('#btn-accuse-next'); await p.waitForTimeout(300); await lines('note');
  await p.waitForTimeout(400); await p.screenshot({ path: `${out}/${n}-over.png` }); console.log(n, 'mode', await cc('mode'), 'notes', JSON.stringify((await cc('save')).notes));
}
console.log(n, 'errors', errs); await b.close(); srv.close();
