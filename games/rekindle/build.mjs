// Builds the game script: node build.mjs [--dev]
import { build } from 'esbuild';
import path from 'node:path';
import fs from 'node:fs'; import { Compiler } from 'inkjs/full';
// The story is written once, for both versions of the game.
fs.copyFileSync('../../unreal/rekindle/Content/Story/story.json', 'story/story.json'); fs.writeFileSync('story/radio.json', new Compiler(fs.readFileSync('story/radio.ink', 'utf8')).Compile().ToJson());
const three = path.resolve('node_modules/three');
await build({ entryPoints: ['src/main.js'], bundle: true, format: 'esm', minify: !process.argv.includes('--dev'), target: ['es2022'], outfile: 'game.js', legalComments: 'linked', logLevel: 'warning',
  loader: { '.json': 'json' }, alias: { 'three/webgpu': `${three}/build/three.webgpu.js`, 'three/tsl': `${three}/build/three.tsl.js`, 'three/addons': `${three}/examples/jsm`, three: `${three}/build/three.webgpu.js` } });
console.log('built game.js');
