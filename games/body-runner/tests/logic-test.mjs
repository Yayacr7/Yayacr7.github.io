// Plays Chapter 1 with no graphics. node tests/logic-test.mjs
import { Path } from '../src/game/path.js'; import { Sim, DT, TUNE } from '../src/game/sim.js'; import { LENGTH, RADIUS, buildLevel, FINISH } from '../src/game/level1.js';
let ok = 0, bad = 0; const check = (n, c, x = '') => { c ? ok++ : bad++; if (!c) console.log('FAIL', n, x); };
const path = new Path({ length: LENGTH + 140, radius: RADIUS, seed: 1 }), level = buildLevel(path);
// path sanity
for (let s = 0; s < LENGTH; s += 37) { const g = A => path.vec(A, s, [0, 0, 0]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], [t, n, b] = [g(path.T), g(path.N), g(path.B)]; check('frame square ' + s, Math.abs(dot(t, n)) < .01 && Math.abs(dot(t, b)) < .01 && Math.abs(dot(n, b)) < .01 && b[1] > 0); }
let sharp = 1e9; for (let i = 12; i < path.n; i++) { const a = path.vec(path.T, i - 12, [0, 0, 0]), b = path.vec(path.T, i, [0, 0, 0]); sharp = Math.min(sharp, 12 / Math.max(1e-6, Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])))); } check('no bend tighter than the vessel', sharp > 16, sharp);
for (const e of level) if (e.type === 'o2') check('oxygen inside the vessel', Math.hypot(e.x, e.y) < path.radius(e.s) * .93 - TUNE.bodyR - .25 + TUNE.reachO2);
// pretend players
function play(kind, seed = 1, easy = false) {
  const s = new Sim(path, level, { easy }); let r = seed * 999 + 1; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647; let n = 0, waited = 0, maxWait = 0, wob = 0; const ev = {}, bounds = [];
  while (!s.done && n < 60 * 600) {
    const inp = {}; if (kind === 'idle') { }
    else {
      let best = null, cost = 1e9; for (const e of s.level) { const d = e.s - s.s; if (d < 2) continue; if (d > 60) break; if (e.type === 'o2' && !e.got && s.o2.length < 6) { const c = d + 3 * Math.hypot(e.x - s.x, e.y - s.y); if (c < cost) { cost = c; best = [e.x, e.y]; } } if (e.type === 'cell' && !e.fed && s.o2.length && d < 45) { const R = path.radius(e.s) * .7, c = d - 30; if (c < cost) { cost = c; best = [Math.cos(e.a) * R, Math.sin(e.a) * R]; } } }
      let [tx, ty] = best || [0, 0]; if (kind === 'good') for (const e of s.level) { const d = e.s - s.s; if (d < -3) continue; if (d > 26) break; let px, py; if (e.type === 'plaque' || e.type === 'white') { const R = path.radius(e.s) * .85; px = Math.cos(e.a) * R; py = Math.sin(e.a) * R; if (Math.hypot(tx - px, ty - py) < 4.4) { tx = -px * .35; ty = -py * .35; } } }
      if (kind === 'poor') { if (n % 20 === 0) wob = rnd() * 6.28; tx += Math.cos(wob) * 1.8; ty += Math.sin(wob) * 1.8; }
      inp.tx = tx; inp.ty = ty; inp.surge = kind === 'good' ? Math.abs(s.off()) < .03 && s.cool <= 0 : rnd() < .02;
    }
    s.step(inp); for (const e of s.take()) ev[e.type] = (ev[e.type] || 0) + 1; n++; waited = s.waiting ? waited + DT : 0; maxWait = Math.max(maxWait, waited); if (!(Math.hypot(s.x, s.y) <= path.radius(s.s)) || Number.isNaN(s.x + s.y + s.s)) bounds.push(s.s);
  }
  return { s, ev, maxWait, bounds, sec: s.t };
}
const g = play('good'), i = play('idle'), ps = [1, 2, 3, 4, 5].map(k => play('poor', k)), pe = [1, 2, 3, 4, 5].map(k => play('poor', k, true));
for (const [n, p] of [['good', g], ['idle', i], ...ps.map((p, k) => ['poor' + k, p])]) { check(n + ' finishes', p.s.done); check(n + ' stays inside', !p.bounds.length, p.bounds[0]); check(n + ' never stuck at a gate', p.maxWait < 1.2, p.maxWait); }
console.log('good', g.sec.toFixed(0) + 's', `${g.s.fed}/${g.s.total}`, 'hits', g.s.hits, 'chain', g.s.best, JSON.stringify(g.ev)); console.log('idle', i.sec.toFixed(0) + 's', i.s.fed, 'hits', i.s.hits); console.log('poor', ps.map(p => `${p.sec.toFixed(0)}s ${p.s.fed}fed ${p.s.hits}hits`).join(' | ')); console.log('poor easy', pe.map(p => `${p.s.fed}fed`).join(' '));
const avg = a => a.reduce((q, p) => q + p.s.fed, 0) / a.length;
check('a good run earns 3 stars', g.s.grade() === 3, g.s.fed); check('doing nothing earns none', i.s.grade() === 0, i.s.fed); check('a poor player still feeds some', avg(ps) >= 4 && avg(ps) < g.s.fed, avg(ps)); check('easy helps', avg(pe) >= avg(ps)); check('riding the beat is faster', g.sec < i.sec - 15); check('oxygen slips away', g.ev.slip > 0 || ps.some(p => p.ev.slip)); check('slippery scene fires once', g.ev.slippery === 1); check('run length', g.sec > 90 && i.sec < 260, `${g.sec} ${i.sec}`);
const g2 = play('good'); check('same inputs, same run', g2.s.t === g.s.t && g2.s.fed === g.s.fed && g2.s.x === g.s.x);
{ const s = new Sim(path, level); while (Math.abs(s.off()) > .02 || s.t < 1) s.step({}); s.step({ surge: true }); check('on the beat is a ride', s.take().some(e => e.type === 'ride')); const t = new Sim(path, level); while (Math.abs(t.off()) < .4 || t.t < 1) t.step({}); t.step({ surge: true }); check('off the beat is not', t.take().some(e => e.type === 'offbeat')); }
// every line a character can say has a voice, a face animation and room in its scene
{ const { readFileSync: rd, existsSync: ex, statSync: st } = await import('node:fs'), { LINES } = await import('../voice/lines.mjs'), { lineId } = await import('../src/engine/lineid.js'), { NAMES } = await import('../src/game/level1.js'), idx = JSON.parse(rd('voice/index.json')), said = [];
  for (const f of ['src/cinema/opening.js', 'src/cinema/river.js', 'src/main.js']) { const src = rd(f, 'utf8'); for (const m of src.matchAll(/(?:\.say\('(\w+)', \w+, |bark\('(\w+)', )'([^']+)'/g)) said.push([m[1] || m[2], m[3]]); for (const m of src.matchAll(/(?:plaque|white|germ): '([^']+[.!])'/g)) said.push(['ferra', m[1]]); } said.push(['ferra', 'That’s the shift. One cell fed.'], ['ferra', 'That’s the shift. Rough one.'], ['bit', 'They all looked so tired. The first one was called Odette.']);
  for (let n = 2; n <= level.filter(e => e.type === 'cell').length; n++) said.push(['ferra', `That’s the shift. ${n} cells fed.`]); for (const n of new Set(level.filter(e => e.type === 'cell').map(e => e.name))) said.push(['bit', `${n} said thank you, though. ${n}’s always cold on the left side.`], ['bit', `And ${n} hums.`], ['bit', `And ${n} was asleep.`]);
  check('the script holds every spoken line', said.length > 140, said.length); for (const [w, t] of said) { const i = lineId(w, t); check('voiced: ' + t, idx[i] > .3 && ex(`dist/assets/voice/${i}.mp3`) && st(`dist/assets/voice/${i}.mp3`).size > 2000); } const ids = new Set(said.map(q => lineId(...q))); check('no voice without a line', LINES.every(l => ids.has(l.id)), LINES.filter(l => !ids.has(l.id)).map(l => l.text).join(' / ')); for (const l of LINES) check('fits its scene: ' + l.text, idx[l.id] <= l.sec + .15, idx[l.id]); }
console.log(`${ok} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
