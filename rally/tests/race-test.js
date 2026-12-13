// Run from the repo root: python3 -m http.server 8777, then node rally/tests/race-test.js (needs Playwright + Chromium).
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  let fails = 0; const say = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
  // 1) full 3-lap race, computer driving the player, all 3 difficulties, no drawing
  for (const diff of [0, 1, 2]) {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => localStorage.setItem('rally.gfx','"low"'));
    await p.goto('http://localhost:8777/rally/'); await p.waitForFunction(() => window.__rally && !document.getElementById('loading'));
    const r = await p.evaluate(d => { const R = window.__rally, G = R.G; R.start({ driver: 3, diff: d, laps: 3 }); G.paused = true; G.autopilot = true; G.jumps = 0;
      R.sim(400, () => { if (G.results) return false; }); const k = G.player;
      return { finished: k.finished, rank: k.rank, laps: k.lapTimes.map(t => +t.toFixed(1)), results: G.results, jumps: G.jumps, rivalsDone: G.karts.filter(x => x.finished).length }; }, diff);
    say(r.finished && r.results && r.laps.length === 3 && r.jumps === 0 && !errs.length, `diff ${diff}: 3-lap race finished, results shown, laps ${r.laps.join(' / ')}, place ${r.rank}, ${r.rivalsDone}/8 finished, lap glitches ${r.jumps}, errors ${errs.length}`);
    await p.close();
  }
  // 2) real-time race with drawing, High and Low, keyboard on a computer and touch on a phone
  for (const [gfx, dev] of [['high', null], ['low', null], ['low', 'iPhone 13 landscape']]) {
    const ctx = await b.newContext(dev ? devices[dev] : { viewport: { width: 1280, height: 720 } }); const p = await ctx.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.addInitScript(g => localStorage.setItem('rally.gfx', JSON.stringify(g)), gfx);
    await p.goto('http://localhost:8777/rally/'); await p.waitForFunction(() => window.__rally && !document.getElementById('loading'));
    if (dev) await p.tap('#startBtn'); else await p.click('#startBtn');
    if (!dev) await p.keyboard.down('ArrowUp');
    await p.waitForFunction(() => window.__rally.G.mode === 'race' && window.__rally.G.raceTime > 1.5, null, { timeout: 120000 });
    const st = await p.evaluate(() => { const G = window.__rally.G; return { speed: G.player.speed, fps: G.perf.fps, js: G.perf.jsMs }; });
    say(st.speed > 10 && !errs.length, `${gfx}${dev ? ' ' + dev : ' desktop'}: live race drives (speed ${st.speed.toFixed(1)}), JS ${st.js.toFixed(2)} ms/frame, errors ${errs.length}${errs.length ? ': ' + errs[0] : ''}`);
    await ctx.close();
  }
  console.log(fails ? fails + ' FAILED' : 'all regression checks passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
