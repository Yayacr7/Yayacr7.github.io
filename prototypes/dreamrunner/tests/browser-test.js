// PROTOTYPE - NOT FOR PRODUCTION
// Dreamrunner browser checks: plays the rules with real key presses in headless Chromium.
// Run: NODE_PATH=$(npm root -g) node prototypes/dreamrunner/tests/browser-test.js [shotDir]
const { chromium, devices } = require('playwright');
const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html') + '?mute=1';
const shotDir = process.argv[2] || null;
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(URL); await p.waitForTimeout(1500);
  const G = (f, a) => p.evaluate(f, a);
  const shot = async n => { if (shotDir) await p.screenshot({ path: path.join(shotDir, n + '.png') }); };
  await G(() => { localStorage.clear(); game.reset(); });
  ok(await G(() => game.mode) === 'title', 'title first');
  await p.click('#bStart'); await p.waitForTimeout(300);
  ok(await G(() => game.mode === 'play' && game.world === 'hub'), 'start enters the hub');
  // walk into the lilac gate with W (camera aimed at it)
  await G(() => { const g = game.worlds.hub.lilacGate.pos; game.teleport(g.x + 2.2, 0, g.z + 2.2, Math.atan2(2.2, 2.2)); });
  await p.keyboard.down('KeyW'); await p.waitForTimeout(1200); await p.keyboard.up('KeyW');
  ok(await G(() => game.world) === 'lilac', 'walking into the pink gate opens the Lilac Stair');
  ok(await G(() => game.mode) === 'rule', 'rule card shows');
  await shot('rule-card');
  await p.keyboard.press('Enter'); ok(await G(() => game.mode) === 'play', 'Enter closes the rule card');
  // stairs: walk up to block B (top 4)
  await G(() => game.teleport(7.5, 0, 6.5, 0));
  await p.keyboard.down('KeyW'); await p.waitForTimeout(1900); await p.keyboard.up('KeyW');
  const by = await G(() => game.player.pos.y);
  ok(Math.abs(by - 4) < 0.05, 'walked up the stairs onto block B (y=' + by.toFixed(2) + ')');
  // jump
  await G(() => { game.worlds.lilac.hollows.forEach(h => h.home && h.pos.set(h.pos.x, 60, h.pos.z)); game.teleport(5, 4, -4, 0); }); await p.waitForTimeout(150);
  await p.keyboard.down('Space'); await p.waitForTimeout(250); const jy = await G(() => game.player.pos.y); await p.keyboard.up('Space');
  ok(jy > 4.6, 'Space jumps (y=' + jy.toFixed(2) + ')');
  await p.waitForTimeout(900); ok(Math.abs(await G(() => game.player.pos.y) - 4) < 0.05, 'lands back on B');
  // water current pushes west along B's channel
  await G(() => game.teleport(6, 4, -8.2, 0)); await p.waitForTimeout(600);
  const wx = await G(() => game.player.pos.x); ok(wx < 5.2, 'water current carries you west (x=' + wx.toFixed(2) + ')');
  // walls: walking into tower A stops you
  await G(() => game.teleport(-1, 0, -5, Math.PI / 2 * -1 + Math.PI)); // face west: camYaw so forward = -x
  await G(() => game.cam(Math.PI / 2));
  await p.keyboard.down('KeyW'); await p.waitForTimeout(800); await p.keyboard.up('KeyW');
  const tx = await G(() => game.player.pos.x); ok(tx > -2 + 0.35 && tx < -1.5, 'tower wall blocks you (x=' + tx.toFixed(2) + ')');
  // rose door: ground of tower A -> floating isle
  await G(() => game.teleport(-5, 0, 1, 0)); await shot('rose-door');
  await p.keyboard.down('KeyW'); await p.waitForTimeout(900); await p.keyboard.up('KeyW');
  const rp = await G(() => ({ x: game.player.pos.x, y: game.player.pos.y, z: game.player.pos.z }));
  ok(rp.y > 6.5 && rp.x > 10, 'the rose door leads to the floating isle, not into the tower (' + JSON.stringify(rp) + ')');
  ok(await G(() => game.events.some(e => e.e === 'door' && e.from === 'rose-b')), 'door event logged');
  await p.waitForTimeout(300); await shot('isle');
  // fragment on the isle
  await G(() => game.teleport(12, 7, -13.2)); await p.waitForTimeout(300);
  ok(await G(() => game.save.lilac[1]), 'fragment 2 collected on the isle');
  // sky door on isle -> tower top
  await G(() => game.teleport(14, 7, -14, Math.PI / 2)); // forward = -x? set camYaw so forward = +x
  await G(() => game.cam(-Math.PI / 2));
  await p.keyboard.down('KeyW'); await p.waitForTimeout(900); await p.keyboard.up('KeyW');
  const sp = await G(() => ({ x: game.player.pos.x, y: game.player.pos.y }));
  ok(Math.abs(sp.y - 8) < 0.1 && sp.x < -2, 'the blue door leads to the tower top (' + JSON.stringify(sp) + ')');
  // Hollows: frozen while seen, moving when unseen
  const h = await G(() => { const w = game.worlds.lilac; const h = w.hollows[0]; game.teleport(-4, 0, 9, 0); game.cam(0, 0.3); h.pos.set(-4, 1.3, 3); return 0; });
  await p.waitForTimeout(700);
  const seenMove = await G(() => { const h = game.worlds.lilac.hollows[0]; return { seen: h.seen, z: h.pos.z }; });
  ok(seenMove.seen && Math.abs(seenMove.z - 3) < 0.05, 'a Hollow you look at does not move');
  await G(() => game.cam(Math.PI, 0.3)); await p.waitForTimeout(700);
  const z2 = await G(() => game.worlds.lilac.hollows[0].pos.z);
  ok(z2 > 3.5, 'it creeps closer when you look away (z=' + z2.toFixed(2) + ')');
  await G(() => game.cam(0, 0.3)); await shot('hollow');
  await p.keyboard.press('KeyF'); await p.waitForTimeout(800);
  ok(await G(() => !game.worlds.lilac.hollows[0].alive), 'the light pulse (F) dispels it');
  // getting touched costs lucidity
  const before = await G(() => game.player.lucidity);
  await G(() => { const h = game.worlds.lilac.hollows[1]; h.pos.set(game.player.pos.x, game.player.pos.y + 0.9, game.player.pos.z + 0.3); });
  await p.waitForTimeout(200);
  ok(await G(() => game.player.lucidity) === before - 1, 'a Hollow touch costs 1 lucidity');
  // falling out returns you to safe ground
  await G(() => game.teleport(-4, 0, 13.4, 0)); await p.waitForTimeout(200);
  await G(() => game.teleport(-4, -3, 16, 0)); await p.waitForTimeout(1500);
  const fp = await G(() => ({ y: game.player.pos.y, f: game.events.some(e => e.e === 'fall') }));
  ok(fp.f && fp.y > -1, 'falling out puts you back on safe ground');
  // collect the rest -> wake gate -> hub
  await G(() => game.teleport(1.9, 4, -8.2)); await p.waitForTimeout(250);
  await G(() => game.teleport(-3, 8, -3)); await p.waitForTimeout(400);
  ok(await G(() => game.save.lilac.every(Boolean)), 'all 3 Lilac fragments');
  const gate = await G(() => { const g = game.worlds.lilac.wakeGate; return g && { x: g.pos.x, y: g.pos.y, z: g.pos.z }; });
  ok(!!gate, 'a way out opens after the third fragment'); await shot('wake-gate');
  await G(g => game.teleport(g.x, g.y, g.z), gate); await p.waitForTimeout(300);
  ok(await G(() => game.world) === 'hub', 'the way out returns to the Threshold');
  // Amber
  await G(() => { game.enter('amber'); game.closeRule(); }); await p.waitForTimeout(200);
  ok(await G(() => game.world) === 'amber', 'Amber Drift entered');
  // low gravity jump is higher
  await p.keyboard.down('Space'); let top = 0; for (let i = 0; i < 10; i++) { await p.waitForTimeout(80); top = Math.max(top, await G(() => game.player.pos.y)); } await p.keyboard.up('Space');
  ok(top > 2.6, 'lighter gravity: jump peak ' + top.toFixed(2) + ' m');
  await p.waitForTimeout(1500);
  // gust pushes you west unless sheltered
  await G(() => { game.teleport(1, 0, 3, 0); game.dreamT = 15 - 6 - 3.4 + 0.05 + 15 * 2; });
  await p.waitForTimeout(100); ok(await G(() => game.gust()) === 2, 'gust is on');
  const gx0 = await G(() => game.player.pos.x); await p.waitForTimeout(700); const gx1 = await G(() => game.player.pos.x);
  ok(gx1 < gx0 - 1, 'the gust slides you west (' + (gx1 - gx0).toFixed(2) + ' m)');
  await shot('gust');
  await G(() => { game.teleport(1.5, 0, -1.5, 0); game.dreamT = 15 - 6 - 3.4 + 0.05 + 15 * 3; }); await p.waitForTimeout(100);
  const sx0 = await G(() => game.player.pos.x); await p.waitForTimeout(700); const sx1 = await G(() => game.player.pos.x);
  ok(Math.abs(sx1 - sx0) < 0.05, 'behind a storm stone you are sheltered (' + (sx1 - sx0).toFixed(3) + ')');
  // sand Hollow only moves in a gust
  await G(() => { game.teleport(-4, 2, -33, 0); game.dreamT = 0; const h = game.worlds.amber.hollows[0]; h.pos.set(-4, 3.4, -38); });
  await p.waitForTimeout(600);
  const hz = await G(() => game.worlds.amber.hollows[0].pos.z); ok(Math.abs(hz + 38) < 0.05, 'sand Hollow holds still while calm');
  await G(() => { game.dreamT = 15 - 6 - 3.4 + 0.05; }); await p.waitForTimeout(500);
  const hz2 = await G(() => game.worlds.amber.hollows[0].pos.z); ok(hz2 > -37.5, 'sand Hollow moves with the gust');
  await p.keyboard.press('KeyF'); await p.waitForTimeout(300);
  // tether: from I3 to the crystal on I4
  await G(() => { game.dreamT = 0; game.teleport(-4, 2, -33, 0); game.cam(0, 0.05); }); await p.waitForTimeout(200);
  await p.keyboard.down('KeyE'); await p.waitForTimeout(300); await shot('tether');
  await p.waitForTimeout(1500); await p.keyboard.up('KeyE'); await p.waitForTimeout(900);
  const tp = await G(() => ({ y: game.player.pos.y, z: game.player.pos.z, t: game.events.some(e => e.e === 'tether') }));
  ok(tp.t && tp.z < -46 && tp.y > 5, 'tether carries you to the far island (' + JSON.stringify(tp) + ')');
  // second tether: from the fragment island to the high island by the citadel
  await G(() => { game.dreamT = 0; game.teleport(12, 9, -64.5, 0); game.cam(Math.atan2(12 - (-1), -64.5 - (-80)), 0.05); }); await p.waitForTimeout(200);
  await p.keyboard.down('KeyE'); await p.waitForTimeout(1800); await p.keyboard.up('KeyE'); await p.waitForTimeout(900);
  const tp2 = await G(() => ({ y: game.player.pos.y, z: game.player.pos.z }));
  ok(tp2.z < -75 && tp2.y > 13, 'second tether reaches the high island (' + JSON.stringify(tp2) + ')');
  // collect amber fragments
  for (const f of [[-5.5, 2.4, -33], [13, 9, -65.5], [0, 14, -84.5]]) { await G(f => { game.dreamT = 0; game.teleport(f[0], f[1], f[2]); }, f); await p.waitForTimeout(300); }
  ok(await G(() => game.save.amber.every(Boolean)), 'all 3 Amber fragments');
  await G(() => game.enter('hub')); await p.waitForTimeout(300);
  ok(await G(() => game.worlds.hub.faultGate.open), 'the Fault opens with 6 fragments');
  await shot('hub-done');
  await G(() => { const g = game.worlds.hub.faultGate.pos; game.teleport(g.x, 0, g.z); }); await p.waitForTimeout(300);
  ok(await G(() => game.mode) === 'ending', 'the Fault shows the ending'); await shot('ending');
  // persistence
  await p.reload(); await p.waitForTimeout(1200);
  ok(await G(() => game.fragCount()) === 6, 'progress saved after reload');
  ok((await p.textContent('#bStart')) === 'Continue', 'Continue button after reload');
  // pause
  await p.click('#bStart'); await p.waitForTimeout(200); await p.keyboard.press('KeyP');
  ok(await G(() => game.mode) === 'paused', 'P pauses');
  ok(errs.length === 0, 'no JS errors: ' + errs.join(' | '));
  await p.close();
  // phone
  for (const [name, dev] of [['iphone', devices['iPhone 13']], ['iphone-landscape', devices['iPhone 13 landscape']], ['ipad', devices['iPad Mini']]]) {
    const ctx = await b.newContext(dev); const q = await ctx.newPage(); const e2 = []; q.on('pageerror', e => e2.push(e.message));
    await q.goto(URL); await q.waitForTimeout(1200);
    await q.evaluate(() => localStorage.clear());
    await q.tap('#bStart'); await q.waitForTimeout(300);
    await q.evaluate(() => { game.enter('amber'); game.closeRule(); }); await q.waitForTimeout(800);
    const vis = await q.evaluate(() => getComputedStyle(document.getElementById('touch')).display);
    ok(vis === 'block', name + ': touch controls shown');
    const sw = await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    ok(sw, name + ': no sideways scroll');
    // stick moves the player
    const s = await q.locator('#stick').boundingBox(); const x0 = await q.evaluate(() => game.player.pos.z);
    await q.evaluate(() => { game.input.z = 1; }); await q.waitForTimeout(400); await q.evaluate(() => { game.input.z = 0; });
    ok((await q.evaluate(() => game.player.pos.z)) < x0 - 0.5, name + ': moving forward works');
    if (shotDir) await q.screenshot({ path: path.join(shotDir, name + '.png') });
    ok(e2.length === 0, name + ': no JS errors ' + e2.join('|'));
    await ctx.close();
  }
  console.log(`${pass} passed, ${fail} failed`);
  await b.close(); process.exit(fail ? 1 : 0);
})();
