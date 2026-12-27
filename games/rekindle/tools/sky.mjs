// Makes the two files the sky is built from: node tools/sky.mjs FOLDER   (FOLDER: node_modules with @takram/three-atmosphere, @takram/three-clouds, three, postprocessing)
//   assets/clouds.bin  cloud shapes, cut down from takram three-clouds (MIT)
//   assets/dusk.bin    the evening sky, computed by takram three-atmosphere (MIT) from its 34 MB of scattering tables, kept as one small map
import fs from 'node:fs'; import path from 'node:path'; import { createServer } from 'node:http'; import { gzipSync } from 'node:zlib'; import { build } from 'esbuild'; import { createRequire } from 'node:module';
const L = path.resolve(process.argv[2]), { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'), C = `${L}/@takram/three-clouds/assets`, A = `${L}/@takram/three-atmosphere/assets`, tmp = fs.mkdtempSync('/tmp/sky-');
const big = fs.readFileSync(`${C}/shape.bin`), half = Buffer.alloc(64 ** 3); for (let z = 0; z < 64; z++) for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { let s = 0; for (let i = 0; i < 8; i++) s += big[((z * 2 + (i >> 2)) * 128 + y * 2 + (i >> 1 & 1)) * 128 + x * 2 + (i & 1)]; half[(z * 64 + y) * 64 + x] = Math.round(s / 8); }
fs.writeFileSync(`${tmp}/in.js`, `
import * as T from 'three'; import { SkyMaterial, PrecomputedTexturesLoader } from '@takram/three-atmosphere';
window.go = async (sun) => {
  const r = new T.WebGLRenderer(); r.setSize(256, 256); const tex = await new PrecomputedTexturesLoader({ format: 'binary', type: T.FloatType, higherOrderScattering: true }).setType(r).loadAsync('/a');
  const m = new SkyMaterial({ sun: false, moon: false, ground: true }); Object.assign(m, tex); m.sunDirection.copy(new T.Vector3(...sun).normalize()); m.sunAngularRadius = .0047; m.irradianceScale = 1;
  // stand at the north pole of the map: up is +z there, so turn our +y up onto it
  m.worldToECEFMatrix?.makeRotationX(Math.PI / 2).setPosition(0, 0, 6356752 + 300); m.sunDirection.set(sun[0], -sun[2], sun[1]).normalize();
  const cam = new T.CubeCamera(.1, 1e6, new T.WebGLCubeRenderTarget(256, { type: T.HalfFloatType })), s = new T.Scene(), q = new T.Mesh(new T.PlaneGeometry(2, 2), m); q.frustumCulled = false; s.add(q); r.toneMapping = T.NoToneMapping; cam.position.set(0, 0, 0); cam.update(r, s);
  const o = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { c: { value: cam.renderTarget.texture } }, vertexShader: 'varying vec2 u; void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u; uniform samplerCube c; void main(){ float a=(u.x-.5)*6.2831853, e=u.y*u.y*1.5707963; vec3 d=vec3(cos(a)*cos(e),sin(e)+.004,sin(a)*cos(e)); gl_FragColor=vec4(textureCube(c,d).rgb,1.); }' }));
  o.frustumCulled = false; const rt = new T.WebGLRenderTarget(128, 64, { type: T.FloatType }); r.setRenderTarget(rt); const s2 = new T.Scene(); s2.add(o); r.render(s2, new T.Camera()); const px = new Float32Array(128 * 64 * 4); r.readRenderTargetPixels(rt, 0, 0, 128, 64, px); return Array.from(px); };`);
await build({ entryPoints: [`${tmp}/in.js`], bundle: true, format: 'iife', outfile: `${tmp}/out.js`, nodePaths: [L], logLevel: 'error' });
const srv = createServer((q, a) => { const u = q.url; const f = u.startsWith('/a/') ? A + u.slice(2) : u === '/out.js' ? `${tmp}/out.js` : null; if (!f) { a.setHeader('content-type', 'text/html'); return a.end('<script src=out.js></script>'); } fs.readFile(f, (e, b) => { a.statusCode = e ? 404 : 200; a.end(b); }); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 300))); p.on('pageerror', (e) => console.log(String(e)));
const url = `http://localhost:${srv.address().port}/`; await p.goto(url); await p.waitForFunction(() => window.go);
// low sun, so the light has crossed a lot of air. The disc itself is drawn by the game.
const px = await p.evaluate((s) => window.go(s), [-.86, .085, .45]);
await p.setContent('<canvas>'); const wx = await p.evaluate(async (d) => { const i = await createImageBitmap(await (await fetch(d)).blob(), { premultiplyAlpha: 'none' }), c = new OffscreenCanvas(256, 256).getContext('2d'); c.drawImage(i, 0, 0, 256, 256); const q = c.getImageData(0, 0, 256, 256).data, o = []; for (let k = 0; k < 65536; k++) o.push(Math.max(q[k * 4], q[k * 4 + 1])); return o; }, 'data:image/png;base64,' + fs.readFileSync(`${C}/local_weather.png`).toString('base64'));
await b.close(); srv.close();
fs.writeFileSync('assets/clouds.bin', gzipSync(Buffer.concat([half, fs.readFileSync(`${C}/shape_detail.bin`), Buffer.from(wx)]), { level: 9 }));
const top = px.reduce((a, v, i) => i % 4 < 3 && v > a ? v : a, 0), out = Buffer.alloc(128 * 64 * 4); for (let i = 0; i < 128 * 64; i++) { const c = [0, 1, 2].map((k) => Math.max(0, px[i * 4 + k] / top)), m = Math.max(...c, 1e-6), e = Math.ceil(Math.log2(m)); c.forEach((v, k) => { out[i * 4 + k] = Math.min(255, Math.round(v / 2 ** e * 255)); }); out[i * 4 + 3] = e + 128; }
fs.writeFileSync('assets/dusk.bin', gzipSync(out, { level: 9 })); const at = (x, y) => [0, 1, 2].map((k) => (px[(y * 128 + x) * 4 + k] / top).toFixed(3)).join(' ');
console.log('brightest', top, '| toward sun', at(118, 4), '| away', at(54, 4), '| up', at(4, 60)); for (const f of ['clouds', 'dusk']) console.log(f, fs.statSync(`assets/${f}.bin`).size);
