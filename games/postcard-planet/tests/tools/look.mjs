// Pictures and sound of the built game. node tests/tools/look.mjs <guide|wonders:a-b|music> <outdir> [WxH] [touch]
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { LANDMARKS } from '../../src/data.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const [what, out, size = '1280x720', touch] = process.argv.slice(2), [w, h] = size.split('x').map(Number);
const root = new URL('../../dist/', import.meta.url).pathname, T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const srv = http.createServer((q, r) => { let p = path.join(root, q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'text/plain' }); r.end(d); }); }).listen(0);
await new Promise((r) => srv.on('listening', r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!touch, isMobile: !!touch });
if (what !== 'guide') await ctx.addInitScript(() => localStorage.setItem('postcardplanet.save.v1', JSON.stringify({ guide: 99, welcomed: true, settings: { gfx: 'low' } })));
const p = await ctx.newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction(() => window.__pp && document.getElementById('loading').classList.contains('gone'), null, { timeout: 60000 });
const shot = (n) => p.screenshot({ path: `${out}/${n}.png` }), sl = (t) => p.waitForTimeout(t);
if (what === 'guide') {
  const til = (f, a) => p.waitForFunction(f, a, { timeout: 30000 }).then(() => true, () => false), g = () => p.evaluate(() => ({ ...window.__pp.play, m: window.__pp.state.modal }));
  const click = (x, y) => (touch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y));
  await sl(700); await shot('g0');
  for (let i = 0; i < 4 && (await g()).guide === 0; i++) { await p.mouse.move(w * 0.6, h * 0.5); await p.mouse.down(); await p.mouse.move(w * 0.35, h * 0.5, { steps: 6 }); await p.mouse.up(); await sl(300); }
  await sl(900); console.log('after spin', (await g()).guide); await shot('g1');
  const at = await p.evaluate(() => { const r = document.getElementById('point'); return [parseFloat(r.style.left), parseFloat(r.style.top)]; }); await click(...at); await sl(400); await shot('g1b');
  await p.click('#pc-go'); await til(() => window.__pp.state.mode === 'island'); await sl(900); await shot('g2-arrive'); await til(() => window.__pp.play.wide < 0.02); await sl(500); await shot('g2');
  const go = async (x, y, z) => { const q = await p.evaluate(([a, c]) => window.__pp.groundScreen(a, c), [x, z]); await click(q.x, q.y); };
  const s = await p.evaluate(() => window.__pp.sign); await go(s.x, 0, s.z); console.log('sign', await til(() => window.__pp.state.modal)); await sl(500); await shot('g2-sign'); await p.keyboard.press('Escape'); await sl(900); await shot('g3');
  let v = await g(); console.log(JSON.stringify(v)); await go(v.pad.x, 0, v.pad.z); console.log('wonder', await til(() => window.__pp.play.fx)); await sl(3000); await shot('g3-wonder'); await til(() => !window.__pp.play.fx); await sl(1200); await shot('g4');
  for (let i = 0; i < 5; i++) { v = await g(); if (v.friend.met) break; await go(v.friend.x, 0, v.friend.z); await sl(3500); } console.log('friend', (await g()).friend.met); await shot('g4-pet'); await sl(1200); await shot('g5'); console.log(JSON.stringify(await g()));
} else if (what.startsWith('wonders')) {
  const [a, z] = what.split(':')[1].split('-').map(Number);
  for (const l of LANDMARKS.slice(a, z)) {
    await p.evaluate((id) => window.__pp.enter(id), l.id); await sl(150);
    const v = await p.evaluate(() => window.__pp.play); await p.evaluate(([x, y]) => { window.__pp.put(x - 1.4, y); window.__pp.near(); }, [v.friend.x, v.friend.z]); await sl(500); await shot(`f-${l.id}`);
    await p.evaluate(() => { window.__pp.wonder(); window.__pp.fxTime(3.4); }); await sl(1300); await shot(`w-${l.id}`);
  }
} else {
  await p.mouse.click(5, h - 5); await sl(300); console.log('live', JSON.stringify(await p.evaluate(() => window.__pp.audio())));
  for (const n of ['globe', 'Europe', 'Asia', 'Africa', 'North America', 'South America', 'Oceania']) {
    const r = await p.evaluate(async (n) => {
      const sr = 44100, S = 48, o = new OfflineAudioContext(1, sr * S, sr), m = new window.__pp.Music(o, o.destination); m.set(n); m.tick(S);
      const d = (await o.startRendering()).getChannelData(0); let pk = 0, sum = 0, quiet = 0, worst = 0;
      for (let i = 0; i < d.length; i++) { pk = Math.max(pk, Math.abs(d[i])); sum += d[i] ** 2; }
      for (let s = 2 * sr; s < d.length - sr; s += sr / 4) { let q = 0; for (let i = s; i < s + sr / 4; i++) q += d[i] ** 2; if (Math.sqrt(q / (sr / 4)) < 0.004) { quiet += 0.25; worst = Math.max(worst, quiet); } else quiet = 0; }
      const u = new Uint8Array(d.length * 2), dv = new DataView(u.buffer); for (let i = 0; i < d.length; i++) dv.setInt16(i * 2, Math.max(-1, Math.min(1, d[i] * 1.6)) * 32767, true);
      let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return { pk: +pk.toFixed(3), rms: +Math.sqrt(sum / d.length).toFixed(3), longestQuiet: worst, pcm: btoa(s) };
    }, n); fs.writeFileSync(`${out}/${n.replace(' ', '-')}.pcm`, Buffer.from(r.pcm, 'base64')); delete r.pcm; console.log(n, JSON.stringify(r));
  }
}
console.log('errors', JSON.stringify(errs.slice(0, 5))); await b.close(); srv.close();
