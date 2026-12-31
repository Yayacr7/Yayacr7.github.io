// Portraits of the game's people in plain light: node tools/heads.mjs OUT.png 'json list of shots' [picture size] [columns]
// A shot: { who, turn, face: { jawOpen: .4 }, light: studio | day | night, size (metres across), look, up }. See src/heads.js.
import { createServer } from 'node:http'; import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { build } from 'esbuild';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
/** Returns { shoot(shot) -> png, close() } */
export async function studio(px = 480) {
  const root = path.resolve(import.meta.dirname, '..'), three = `${root}/node_modules/three`, js = (await build({ entryPoints: [`${root}/src/heads.js`], bundle: true, format: 'esm', write: false, define: { STUDIO: 'false', 'process.env.NODE_ENV': '"production"' }, loader: { '.json': 'json' }, logLevel: 'error', alias: { 'three/webgpu': `${three}/build/three.webgpu.js`, 'three/tsl': `${three}/build/three.tsl.js`, 'three/addons': `${three}/examples/jsm`, three: `${three}/build/three.webgpu.js` } })).outputFiles[0].text;
  const srv = createServer((q, a) => { const u = q.url.split('?')[0]; if (u === '/') { a.setHeader('content-type', 'text/html'); return a.end('<body style="margin:0;overflow:hidden"><canvas style="width:100vw;height:100vh;display:block"></canvas><script type=module src=/heads.js></script>'); } if (u === '/heads.js') { a.setHeader('content-type', 'text/javascript'); return a.end(js); } fs.readFile(root + u, (e, b) => { a.statusCode = e ? 404 : 200; a.end(b); }); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: px, height: Math.round(px * 1.2) } }), errors = [];
  p.on('console', (m) => { const t = m.text().slice(0, 700); if (m.type() === 'error' && !/favicon|404/.test(t)) errors.push(t); }); p.on('pageerror', (e) => errors.push(String(e.stack).slice(0, 700)));
  await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction(() => window.ready, null, { timeout: 60000 }); await p.evaluate(() => window.ready);
  return { errors, page: p, url: `http://localhost:${srv.address().port}/`, shoot: async (s) => { await p.evaluate((s) => window.shoot(s), s); return p.screenshot(); }, close: async () => { await b.close(); srv.close(); } };
}
if (process.argv[1] === import.meta.filename) {
  const [out, list, px = '480', cols] = process.argv.slice(2), shots = JSON.parse(list), s = await studio(+px), t = Date.now(), pics = []; for (const q of shots) pics.push((await s.shoot(q)).toString('base64')); if (s.errors.length) console.log(s.errors.slice(0, 4));
  const n = +(cols ?? shots.length), W = +px * n, H = Math.round(+px * 1.2) * Math.ceil(shots.length / n); await s.page.setViewportSize({ width: W, height: H }); await s.page.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${n},${px}px)">${pics.map((b) => `<img style="display:block" src="data:image/png;base64,${b}">`).join('')}`); await s.page.screenshot({ path: out }); console.log(out, Date.now() - t, 'ms'); await s.close();
}
