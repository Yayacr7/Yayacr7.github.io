// Measures how hard the stealth is for the test player (a log, not a pass/fail).
// node tests/tools/stealth-measure.mjs <game folder> <difficulty> <level> <seeds>
import { pathToFileURL } from 'node:url';
const [root, difficulty, level, n] = process.argv.slice(2);
const { Heist } = await import(pathToFileURL(root + '/src/crew.js'));
const { bot } = await import(pathToFileURL(root + '/tests/bot.mjs'));
let done = 0, caught = 0, seen = 0, chase = 0, phew = 0; const times = [];
for (let s = 1; s <= +n; s++) {
  const h = new Heist({ seed: s * 97 + 5, difficulty, level: +level }), t = bot(h, true);
  for (let i = 0; i < 30 * 700 && h.phase === 'play'; i++) { h.update(1 / 30, t()); for (const e of h.takeEvents()) { if (e.type === 'notice') seen++; if (e.type === 'spotted') chase++; if (e.type === 'phew') phew++; } }
  if (h.phase !== 'play') { done++; times.push(h.t); } caught += h.stats.caught;
}
times.sort((a, b) => a - b);
console.log(`${difficulty} heist ${level}: ${done}/${n} done, median ${Math.round(times[times.length >> 1])} s, seen ${seen}, chases ${chase}, got away before a chase ${phew}, catches ${caught}`);
