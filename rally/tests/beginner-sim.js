// Run from the repo root: python3 -m http.server 8777, then node rally/tests/beginner-sim.js <label> [races per style] (needs Playwright + Chromium).
// Compare versions by serving an older copy elsewhere and setting URL=...; HELP=false runs with Steering help off.
// Simulated beginner for Skyforge Rally: drives only through the player's real inputs (keys or touch).
// usage: node beginner.js <label> [races per style]
const { chromium } = require('playwright');
const label = process.argv[2] || 'run', RUNS = +(process.argv[3] || 6);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const out = {};
  for (const style of (process.env.STYLES || 'tap,drift,touch').split(',')) {
    const rows = [];
    for (let seed = 1; seed <= RUNS; seed++) {
      const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
      const errs = []; p.on('pageerror', e => errs.push(e.message));
      await p.addInitScript(([s, HELP]) => {
        localStorage.setItem('rally.gfx', '"low"'); if (HELP !== null) localStorage.setItem('rally.help', HELP);
        let x = s * 2654435761 >>> 0; Math.random = () => ((x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296);
      }, [seed, process.env.HELP == null ? null : process.env.HELP]);
      await p.goto(process.env.URL || 'http://localhost:8777/rally/');
      if (process.env.DRIFTHELP) await p.evaluate(m => window.__rally.G.driftHelp = +m, process.env.DRIFTHELP);
      await p.waitForFunction(() => window.__rally && !document.getElementById('loading'), null, { timeout: 60000 });
      const r = await p.evaluate(({ style, seed }) => {
        const R = window.__rally, G = R.G, K = R.input.keys, T = R.input.touch;
        const useTouch = style === 'touch';
        if (useTouch) { G.touch = true; document.body.classList.add('touch'); }
        R.start({ driver: 0, diff: 1, laps: 2 });
        G.paused = true; // stop the draw loop; the test steps the race itself
        let h = seed * 977 >>> 0; const rr = () => ((h = (Math.imul(h, 1103515245) + 12345) >>> 0) / 4294967296);
        const m = { off: 0, wall: 0, wallHits: 0, stuck: 0, wrong: 0, resets: 0, boosts: 0, driftTries: 0, t: 0, flips: 0, latSum: 0, n: 0 };
        let decideT = 0, queue = [], cur = 0, lapse = 0, aim = 0, stuckT = 0, driftHold = 0, inWall = false, prevDir = 0, prevTier = 0, lastSteer = 0;
        const setSteer = s => {
          if (useTouch) { T.left = s < 0; T.right = s > 0; T.steer = s; }
          else { K.ArrowLeft = s < 0; K.ArrowRight = s > 0; }
        };
        if (!useTouch) K.ArrowUp = true;
        const dt = 1 / 60;
        const limit = R.sim(260, () => {
          const k = G.player, ti = k.ti;
          if (k.finished) return false;
          if (G.mode !== 'race') return;
          m.t += dt; m.n++;
          if (ti.ok) m.latSum += Math.abs(ti.lat);
          if (k.offroad) m.off += dt;
          const touching = ti.ok && Math.abs(ti.lat) > R.WALL - 1.7;
          if (touching) m.wall += dt;
          if (touching && !inWall && k.speed > 12) m.wallHits++;
          inWall = touching;
          if (k.speed < 4) { m.stuck += dt; stuckT += dt; } else stuckT = 0;
          if (k.wrongT > 1) m.wrong += dt;
          if (prevDir && !k.driftDir && prevTier > 0) m.boosts++;
          prevDir = k.driftDir; prevTier = k.driftTier;
          // a beginner presses R (back on track) after being stuck for 3 seconds
          if (stuckT > 3) { R.respawn(); m.resets++; stuckT = 0; }
          // decide about 7 times a second, act 0.2 s later (reaction time)
          decideT -= dt;
          if (decideT <= 0 && ti.ok) {
            decideT = 0.14;
            aim = Math.max(-4, Math.min(4, aim + (rr() - 0.5) * 1.6));
            const look = 8 + Math.max(0, k.speed) * 0.3, f = R.frameAt(ti.s + look);
            const tx = f.x + f.rx * aim, tz = f.z + f.rz * aim, want = Math.atan2(tx - k.pos.x, tz - k.pos.z);
            let err = want - k.yaw; while (err > Math.PI) err -= 2 * Math.PI; while (err < -Math.PI) err += 2 * Math.PI;
            let s = err < -0.09 ? 1 : err > 0.09 ? -1 : 0;
            if (lapse > 0) s = 0; else if (rr() < 0.025) lapse = 0.45;
            queue.push([0.2, s]);
            // drift: at a visible bend, hold drift while steering in, let go after 1-1.8 s
            if ((style === 'drift' || style === 'touch') && driftHold <= 0 && !k.driftDir && k.speed > 24) {
              const c = R.curv(ti.i + 12);
              // people drift INTO the bend: only when already steering toward it
              const f0 = R.frameAt(ti.s), f1 = R.frameAt(ti.s + 30);
              let turn = Math.atan2(f1.tx, f1.tz) - Math.atan2(f0.tx, f0.tz); while (turn > Math.PI) turn -= 2 * Math.PI; while (turn < -Math.PI) turn += 2 * Math.PI;
              const bendDir = turn < 0 ? 1 : -1;
              if (Math.abs(c) > 0.3 && cur === bendDir && rr() < 0.6) { driftHold = 1 + rr() * 0.8; m.driftTries++; }
            }
          }
          lapse = Math.max(0, lapse - dt);
          for (const q of queue) q[0] -= dt;
          while (queue.length && queue[0][0] <= 0) cur = queue.shift()[1];
          if (cur !== lastSteer && cur !== 0 && lastSteer !== 0) m.flips++;
          if (cur !== 0) lastSteer = cur;
          setSteer(cur);
          if (driftHold > 0) { driftHold = Math.max(0, driftHold - dt); if (useTouch) T.drift = driftHold > 0; else K.Space = driftHold > 0; }
        });
        const k = G.player;
        return { autoResets: G.autoResets || 0, finished: k.finished, time: k.finished ? +k.finishTime.toFixed(1) : null, rank: k.rank, off: +m.off.toFixed(1), wall: +m.wall.toFixed(1), wallHits: m.wallHits,
          stuck: +m.stuck.toFixed(1), wrong: +m.wrong.toFixed(1), resets: m.resets, boosts: m.boosts, driftTries: m.driftTries, flipsPerMin: +(m.flips / m.t * 60).toFixed(0), meanLat: +(m.latSum / m.n).toFixed(1) };
      }, { style, seed });
      r.errs = errs.length; rows.push(r); await p.close();
    }
    const avg = key => +(rows.reduce((a, r) => a + (r[key] || 0), 0) / rows.length).toFixed(2);
    out[style] = { finished: rows.filter(r => r.finished).length + '/' + rows.length, time: avg('time'), rank: avg('rank'), off: avg('off'), wall: avg('wall'), wallHits: avg('wallHits'), stuck: avg('stuck'), wrong: avg('wrong'), resets: avg('resets'), autoResets: avg('autoResets'), boosts: avg('boosts'), driftTries: avg('driftTries'), flipsPerMin: avg('flipsPerMin'), meanLat: avg('meanLat'), errs: rows.reduce((a, r) => a + r.errs, 0), rows };
  }
  require('fs').writeFileSync(require('path').join(require('os').tmpdir(), `rally-beginner-${label}.json`), JSON.stringify(out, null, 1));
  for (const [s, o] of Object.entries(out)) { const { rows, ...sum } = o; console.log(s.padEnd(6), JSON.stringify(sum)); }
  await b.close();
})();
