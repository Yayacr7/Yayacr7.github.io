// Every story place can be walked to from every other, both ways.
import fs from 'node:fs'; import { gunzipSync } from 'node:zlib'; import { Nav } from '../src/nav.js'; import { ModelFile } from '../src/load.js';
const b = gunzipSync(fs.readFileSync('assets/nav.bin')), nav = Nav.load(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)), P = (await ModelFile.open(fs.readFileSync('assets/city.bin'))).info.world.places, pts = Object.entries(P).map(([k, v]) => [k, [v[0], v[2], -v[1]]]); let bad = 0, n = 0;
for (const [i, a] of pts) for (const [j, c] of pts) if (i !== j) { n++; if (!nav.path(a, c, 1e6)) { bad++; console.log('no way', i, '->', j); } } if (nav.path([0, 0, 0], [0, 300, 0])) { bad++; console.log('control: found a way into the sky'); }
console.log(`nav: ${n} walks, ${bad} missing`); process.exit(bad ? 1 : 0);
