// Builds the game script: node build.mjs [--dev]
import { build } from 'esbuild';
import path from 'node:path';
import fs from 'node:fs'; import { Compiler } from 'inkjs/full';
// The story is written once, for both versions of the game.
fs.copyFileSync('../../unreal/rekindle/Content/Story/story.json', 'story/story.json'); fs.writeFileSync('story/tale.json', new Compiler(fs.readFileSync('story/tale.ink', 'utf8')).Compile().ToJson());
import { gzipSync } from 'node:zlib';
// Rapier carries its machine code as text inside the script; send it as a file of its own instead, a third of the size.
const rapier = { name: 'rapier', setup(b) { b.onLoad({ filter: /rapier3d-compat[\\/]dist[\\/]rapier\.mjs$/ }, (a) => ({ loader: 'js', contents: fs.readFileSync(a.path, 'utf8').replace(/\w+\.toByteArray\("([A-Za-z0-9+/=]{100000,})"\)\.buffer/, (_, code) => { fs.writeFileSync('assets/rapier.bin', gzipSync(Buffer.from(code, 'base64'), { level: 9 })); return 'globalThis.rapierCode'; }) })); } };
const three = path.resolve('node_modules/three');
const studio = process.argv.includes('studio'); // the Theatre.js editor (AGPL): for our own desk only, never published
if (!fs.existsSync('story/film.json')) await import('./tools/direct.mjs');
if (studio) fs.writeFileSync('studio.html', fs.readFileSync('index.html', 'utf8').replace('game.js', 'game.studio.js'));
await build({ entryPoints: ['src/main.js'], bundle: true, format: 'esm', minify: !process.argv.includes('--dev'), target: ['es2022'], outfile: studio ? 'game.studio.js' : 'game.js', define: { STUDIO: String(studio), 'process.env.NODE_ENV': '"production"' }, legalComments: 'linked', logLevel: 'warning',
  plugins: [rapier], loader: { '.json': 'json' }, alias: { 'three/webgpu': `${three}/build/three.webgpu.js`, 'three/tsl': `${three}/build/three.tsl.js`, 'three/addons': `${three}/examples/jsm`, three: `${three}/build/three.webgpu.js` } });
console.log('built', studio ? 'studio.html' : 'game.js');
// pmndrs denoiser: compute shaders, so WebGPU only. A file of its own, using the game's copy of three.js.
const ours = { name: 'ours', setup(b) { b.onResolve({ filter: /^three(\/webgpu|\/tsl)?$/ }, (a) => ({ path: a.path, namespace: 'ours' })); b.onLoad({ filter: /.*/, namespace: 'ours' }, (a) => ({ contents: `module.exports = globalThis.rekindleThree.${a.path === 'three/tsl' ? 'tsl' : 'webgpu'}` })); } };
await build({ stdin: { contents: "import { ffxReflections } from 'denoiser/three'; export default ffxReflections;", resolveDir: '.' }, bundle: true, format: 'esm', minify: true, target: ['es2022'], outfile: 'denoise.js', legalComments: 'linked', logLevel: 'warning', plugins: [ours], external: ['onnxruntime-web*'] });
// Every library that ships in the game, with its own licence.
const libs = ['three', 'three-mesh-bvh', '@theatre/core', '@theatre/dataverse', 'n8ao-webgpu', 'denoiser', 'navcat', 'mathcat', 'mistreevous', 'lotto-draw', '@dimforge/rapier3d-compat', 'inkjs', '@met4citizen/talkinghead', 'callable-lipsync'].map((n) => { const d = `node_modules/${n}`; if (!fs.existsSync(d)) return ''; const j = JSON.parse(fs.readFileSync(`${d}/package.json`)); return `==== ${n} ${j.version} (${j.license ?? 'see below'})\n` + fs.readdirSync(d).filter((f) => /^(licen|notice)/i.test(f)).map((f) => fs.readFileSync(`${d}/${f}`, 'utf8').trim()).join('\n\n'); }).filter(Boolean);
fs.writeFileSync('LIBRARIES.txt', libs.join('\n\n\n') + '\n');
