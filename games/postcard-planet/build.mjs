// Builds Postcard Planet into dist/: one bundled script plus the page.
import { build } from 'esbuild';
import { mkdirSync, copyFileSync, rmSync } from 'node:fs';

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });
await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  format: 'esm',
  minify: true,
  target: ['es2020'],
  outfile: 'dist/game.js',
  legalComments: 'linked',
  loader: { '.json': 'json' },
});
copyFileSync('src/index.html', 'dist/index.html');
copyFileSync('src/style.css', 'dist/style.css');
console.log('built dist/');
