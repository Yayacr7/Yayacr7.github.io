// Builds the capture-only page into tests/film/out (never shipped).
import { build } from 'esbuild';
import { mkdirSync, copyFileSync, rmSync } from 'node:fs';
const out = process.argv[2] || 'tests/film/out';
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
await build({ entryPoints: ['tests/film/entry.js'], bundle: true, format: 'esm', minify: false, target: ['es2020'], outfile: out + '/game.js', loader: { '.json': 'json' } });
copyFileSync('src/index.html', out + '/index.html');
copyFileSync('src/style.css', out + '/style.css');
console.log('built ' + out);
