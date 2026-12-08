/* Browser tests for MIX MONSTERS (Playwright + Chromium).
   1. Serve the site:   python3 -m http.server 8765   (from the repo root)
   2. Run:              node mix-monsters/tests/browser-test.js
   Optional: BASE=http://localhost:8765/mix-monsters/ node ... */
const { chromium, devices } = require('playwright');
const path = require('path');
const BASE = process.env.BASE || 'http://localhost:8765/mix-monsters/';
let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log('FAIL: ' + msg); } }
const force = { force: true };

async function fresh(browser, opts, initScript) {
  const ctx = await browser.newContext(opts || { viewport: { width: 1366, height: 768 } });
  if (initScript) await ctx.addInitScript(initScript);
  const page = await ctx.newPage();
  const errors = [], external = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('request', r => { const u = r.url(); if (!u.startsWith('http://localhost') && !u.startsWith('data:') && !u.startsWith('file:') && !u.startsWith('blob:')) external.push(u); });
  return { ctx, page, errors, external };
}
async function start(page) {
  await page.goto(BASE);
  await page.waitForTimeout(300);
  await page.click('#playBtn', force);
  await page.waitForTimeout(250);
  if (await page.locator('[data-claim]').count()) await page.click('[data-claim]', force);
  for (let i = 0; i < 3 && await page.locator('[data-next]').count(); i++) { await page.click('[data-next]', force); await page.waitForTimeout(80); }
  await page.waitForTimeout(150);
}
async function closeModals(page) { await page.evaluate(() => { let n = 0; while (document.querySelector('.modal-back') && n++ < 20) { const x = document.querySelector('.modal-back .x, .modal-back [data-ok], .modal-back [data-back]'); if (x) x.click(); else document.querySelector('.modal-back').remove(); } }); }

(async () => {
  const browser = await chromium.launch();

  /* ---- 1. Core journey on desktop: tap to mix, reveal, known mix, fizzle ---- */
  {
    const { ctx, page, errors, external } = await fresh(browser);
    await start(page);
    ok(await page.locator('#screen-lab.active').count() === 1, 'lab opens after PLAY');
    ok(await page.locator('.tile').count() === 4, 'start with 4 base monsters');
    await page.click('.tile[data-id="fire"]'); await page.click('.tile[data-id="water"]');
    await page.waitForTimeout(600);
    ok(await page.locator('.cauldron.mixing').count() === 1, 'cauldron shakes while mixing (suspense)');
    await page.waitForTimeout(1400);
    ok((await page.locator('.reveal h2').textContent()) === 'Steam Puff', 'Fire + Water = Steam Puff reveal');
    ok(await page.locator('.reveal .new-banner').textContent() === 'NEW DISCOVERY!', 'NEW DISCOVERY banner');
    ok((await page.locator('.reveal .fact').textContent()).includes('Real fact'), 'fact shown');
    await page.click('[data-ok]');
    await closeModals(page);
    // known mix is instant
    await page.click('.tile[data-id="water"]'); await page.click('.tile[data-id="fire"]');
    await page.waitForTimeout(300);
    ok(await page.locator('.reveal').count() === 0, 'known mix has no modal');
    ok((await page.textContent('#labMsg')).includes('already'), 'known mix message');
    // fizzle with hint
    const bad = await page.evaluate(() => { const ids = Object.keys(MM.state.discovered); for (const a of ids) for (const b of ids) if (!MM.mixResult(a, b)) return [a, b]; return null; });
    ok(!!bad, 'found an invalid pair to test');
    await page.click(`.tile[data-id="${bad[0]}"]`); await page.click(`.tile[data-id="${bad[1]}"]`);
    await page.waitForTimeout(400);
    const msg = await page.textContent('#labMsg');
    ok(/Hmm|Try another/.test(msg), 'fizzle gives a hint: ' + msg);
    ok(await page.evaluate(() => MM.state.stats.fizzles) === 1, 'fizzle counted');
    // skip after first time: tap the cauldron
    await page.click('.tile[data-id="water"]'); await page.click('.tile[data-id="earth"]');
    await page.waitForTimeout(450);
    await page.click('#cauldron', force);
    await page.waitForTimeout(150);
    ok((await page.locator('.reveal h2').textContent()) === 'Mud Buddy', 'tapping skips the suspense the 2nd time');
    await closeModals(page);
    // keyboard: Enter on tiles
    await page.focus('.tile[data-id="air"]'); await page.keyboard.press('Enter');
    await page.focus('.tile[data-id="fire"]'); await page.keyboard.press('Enter');
    await page.waitForTimeout(2000);
    ok((await page.locator('.reveal h2').textContent().catch(() => '')) === 'Spark Bat', 'keyboard Enter mixes Air + Fire');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);
    ok(await page.locator('.reveal').count() === 0, 'Escape closes the reveal');
    // persistence after reload
    const goo = await page.evaluate(() => MM.state.goo);
    await page.waitForTimeout(400);
    await page.reload(); await page.waitForTimeout(300);
    const after = await page.evaluate(() => ({ n: Object.keys(MM.state.discovered).length, goo: MM.state.goo, daily: MM.state.daily.last }));
    ok(after.n === 8 && after.goo === goo && await page.evaluate(() => !!MM.state.discovered.plant), 'progress saved after refresh, Level 2 unlocked Sprout (' + after.n + ' monsters, ' + after.goo + ' goo)');
    ok(after.daily !== '', 'daily reward claimed and saved');
    ok(errors.length === 0, 'no console errors in core journey: ' + errors.join(' | '));
    ok(external.length === 0, 'no requests to other websites: ' + external.join(', '));
    await ctx.close();
  }

  /* ---- 2. Every recipe works through the real mix code ---- */
  {
    const { ctx, page, errors } = await fresh(browser);
    await start(page);
    const res = await page.evaluate(async () => {
      MM.state.settings.skipMix = true; MM.state.seenMixAnim = true;
      const bad = [];
      for (const r of MM.RECIPE_DATA) {
        MM.state.discovered[r[0]] = 1; MM.state.discovered[r[1]] = 1; delete MM.state.discovered[r[2]];
        MM.Lab.mix(r[0], r[1]);
        // Rare finds wait 0.14s (wind-up) before the reveal: wait for it.
        for (let t = 0; t < 80 && !document.querySelector('.reveal h2'); t++) await new Promise(res => setTimeout(res, 5));
        const title = document.querySelector('.reveal h2');
        if (!MM.state.discovered[r[2]] || !title || title.textContent !== MM.MONSTERS[r[2]].name) bad.push(r.join('+'));
        while (document.querySelector('.modal-back')) document.querySelector('.modal-back').remove();
        MM.UI.flushLevelUps && (MM.UI._q = 0);
      }
      return { bad, total: MM.RECIPE_DATA.length, found: Object.keys(MM.state.discovered).length };
    });
    ok(res.bad.length === 0, 'every recipe makes its monster: failed ' + res.bad.join(', '));
    ok(res.total >= 100, res.total + ' recipes tested');
    // book shows 100% and all cards
    await page.evaluate(() => { MM.ELEMENT_ORDER.forEach(e => MM.state.discovered[e] = 1); MM.Progress.checkAchievements(); });
    await closeModals(page);
    await page.click('#nav [data-screen="book"]');
    await page.waitForTimeout(200);
    ok((await page.textContent('#bookPct')).includes('100%'), 'book 100% when all found');
    ok(await page.locator('.bcard.unknown').count() === 0, 'no silhouettes left');
    ok(await page.locator('.badge.got').count() === 4, 'all 4 badges');
    // unique rendered images
    const uniq = await page.evaluate(() => { const s = new Set(MM.MONSTER_LIST.map(m => MM.Render.url(m.id, 80, { plain: true }))); return s.size; });
    ok(uniq === await page.evaluate(() => MM.MONSTER_LIST.length), 'every monster renders a different picture (' + uniq + ')');
    ok(errors.length === 0, 'no errors mixing all recipes: ' + errors.slice(0, 3).join(' | '));
    await ctx.close();
  }

  /* ---- 3. Real mouse drag & drop, and drop one monster on another ---- */
  {
    const { ctx, page, errors } = await fresh(browser);
    await start(page);
    async function drag(sel, target) {
      const a = await page.locator(sel).boundingBox(), b = await page.locator(target).boundingBox();
      await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down();
      for (let i = 1; i <= 12; i++) await page.mouse.move(a.x + a.width / 2 + (b.x + b.width / 2 - a.x - a.width / 2) * i / 12, a.y + a.height / 2 + (b.y + b.height / 2 - a.y - a.height / 2) * i / 12);
      const ghost = await page.locator('.drag-ghost').count();
      await page.mouse.up();
      return ghost;
    }
    ok(await drag('.tile[data-id="earth"]', '#cauldron') === 1, 'mouse drag shows a ghost monster');
    ok(await page.evaluate(() => MM.Lab._slots()[0]) === 'earth', 'mouse drop into cauldron fills slot');
    await drag('.tile[data-id="air"]', '#cauldron');
    await page.waitForTimeout(2000);
    ok((await page.locator('.reveal h2').textContent()) === 'Dust Bunny', 'drag-drop Earth + Air = Dust Bunny');
    await closeModals(page);
    await drag('.tile[data-id="fire"]', '.tile[data-id="earth"]');
    await page.waitForTimeout(2000);
    ok((await page.locator('.reveal h2').textContent()) === 'Lava Pup', 'drop Fire onto Earth tile mixes them');
    ok(errors.length === 0, 'no errors in drag: ' + errors.join(' | '));
    await ctx.close();
  }

  /* ---- 4. Real touch drag on a phone (CDP touch events) ---- */
  {
    const { ctx, page, errors } = await fresh(browser, devices['iPhone 13']);
    await start(page);
    const cdp = await ctx.newCDPSession(page);
    async function touchDrag(sel, target, sideways) {
      const a = await page.locator(sel).boundingBox(), b = await page.locator(target).boundingBox();
      const x0 = a.x + a.width / 2, y0 = a.y + a.height / 2, x1 = sideways ? x0 - 120 : b.x + b.width / 2, y1 = sideways ? y0 : b.y + b.height / 2;
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
      for (let i = 1; i <= 14; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + (x1 - x0) * i / 14, y: y0 + (y1 - y0) * i / 14 }] }); await page.waitForTimeout(16); }
      const ghost = await page.locator('.drag-ghost').count();
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      return ghost;
    }
    ok(await touchDrag('.tile[data-id="water"]', '#cauldron') === 1, 'touch drag shows ghost');
    await page.waitForTimeout(100);
    ok(await page.evaluate(() => MM.Lab._slots()[0]) === 'water', 'touch drop fills slot');
    await touchDrag('.tile[data-id="air"]', '#slotB');
    await page.waitForTimeout(2000);
    ok((await page.locator('.reveal h2').textContent()) === 'Raindrop Sprite', 'touch drag-drop Water + Air = Raindrop Sprite');
    await closeModals(page);
    ok(await touchDrag('.tile[data-id="fire"]', '#cauldron', true) === 0, 'sideways swipe does not start a drag (it scrolls the shelf)');
    await page.waitForTimeout(100);
    ok(await page.evaluate(() => MM.Lab._slots()[0]) === null, 'sideways swipe adds nothing');
    // touch tap adds
    await page.tap('.tile[data-id="earth"]');
    ok(await page.evaluate(() => MM.Lab._slots()[0]) === 'earth', 'tap adds on phone');
    ok(errors.length === 0, 'no errors in touch: ' + errors.join(' | '));
    await ctx.close();
  }

  /* ---- 5. Book hints, card, dress-up, shop, habitat, missions, settings ---- */
  {
    const { ctx, page, errors } = await fresh(browser, { viewport: { width: 1366, height: 768 }, permissions: ['clipboard-read', 'clipboard-write'] },
      () => { window.__spoken = []; window.speechSynthesis && (window.speechSynthesis.speak = u => window.__spoken.push(u.text)); });
    await start(page);
    await page.evaluate(() => { MM.state.goo = 1000; MM.UI.updateHeader(); });
    await page.click('#nav [data-screen="book"]'); await page.waitForTimeout(150);
    ok(await page.locator('.bcard').count() === await page.evaluate(() => MM.MONSTER_LIST.length), 'book shows every slot');
    ok(await page.locator('.bcard.unknown').count() > 100, 'undiscovered are silhouettes');
    await page.locator('.bcard.unknown >> nth=20').click(); await page.waitForTimeout(100);
    const hintBefore = await page.evaluate(() => MM.state.goo);
    await page.click('[data-hint]'); await page.waitForTimeout(100);
    ok(await page.evaluate(() => MM.state.goo) < hintBefore, 'hint costs Goo');
    ok(!(await page.textContent('.modal')).includes('??? + ???'), 'hint reveals an ingredient');
    await closeModals(page);
    // element + rarity filter
    await page.click('#elFilter .chip:nth-child(3)'); await page.waitForTimeout(80);
    const waterOnly = await page.evaluate(() => MM.MONSTER_LIST.filter(m => m.element === 'water').length);
    ok(await page.locator('.bcard').count() === waterOnly, 'element filter works');
    await page.click('#elFilter .chip:nth-child(1)'); await page.click('#rarFilter .chip:nth-child(6)'); await page.waitForTimeout(80);
    const secretCount = await page.evaluate(() => MM.MONSTER_LIST.filter(m => m.rarity === 'secret').length);
    ok(secretCount === 12 && await page.locator('.bcard').count() === secretCount, 'secret filter shows all 12 secrets');
    await page.click('#rarFilter .chip:nth-child(1)');
    // card + read aloud
    await page.locator('.bcard.known').first().click(); await page.waitForTimeout(120);
    await page.click('[data-say]'); await page.waitForTimeout(80);
    ok((await page.evaluate(() => window.__spoken.length)) === 1, 'read-aloud speaks the card');
    await page.click('[data-card]'); await page.waitForTimeout(200);
    const clip = await page.evaluate(() => navigator.clipboard.readText()).catch(() => '');
    ok(clip.includes('MIX MONSTERS'), 'recipe card copied: ' + clip.slice(0, 60));
    await closeModals(page);
    // shop: buy a hat, wear it
    await page.click('#nav [data-screen="shop"]'); await page.waitForTimeout(100);
    await page.locator('.item .btn.gold').first().click();
    ok(await page.evaluate(() => !!MM.state.owned.hat_party && MM.state.goo < 1000), 'bought Party Hat with Goo');
    await page.click('#nav [data-screen="book"]'); await page.waitForTimeout(100);
    await page.click('.bcard.known >> nth=0'); await page.waitForTimeout(100);
    await page.click('.dress .chip:has-text("Party Hat")');
    ok(await page.evaluate(() => MM.state.outfits.fire && MM.state.outfits.fire.hat === 'hat_party'), 'monster wears the hat');
    await closeModals(page);
    // cauldron skin
    await page.click('#nav [data-screen="shop"]'); await page.click('#shopTabs .chip:nth-child(3)'); await page.locator('.item .btn.gold').first().click();
    await page.click('#nav [data-screen="lab"]'); await page.waitForTimeout(100);
    ok(await page.locator('.cauldron.cauldron_slime').count() === 1, 'cauldron skin applied');
    // habitat
    await page.click('#nav [data-screen="habitat"]'); await page.waitForTimeout(150);
    await page.click('#habAddBtn'); await page.waitForTimeout(100);
    const tiles = page.locator('.pick-grid .tile');
    for (let i = 0; i < 4; i++) await tiles.nth(i).click();
    await closeModals(page); await page.waitForTimeout(500);
    ok(await page.evaluate(() => MM.state.habitat.placed.length) === 4, 'placed 4 monsters in habitat');
    // tap a monster in the canvas
    const tapped = await page.evaluate(() => MM.state.stats.habitatTaps);
    const box = await page.locator('#habCanvas').boundingBox();
    for (let x = 0.1; x < 1; x += 0.05) for (let y = 0.6; y < 0.95; y += 0.1) await page.mouse.click(box.x + box.width * x, box.y + box.height * y);
    ok(await page.evaluate(() => MM.state.stats.habitatTaps) > tapped, 'tapping habitat monsters reacts');
    // goo production with a cap
    await page.evaluate(() => { MM.state.habitat.lastTick = Date.now() - 3 * 24 * 3600 * 1000; MM.state.habitat.tank = 0; });
    const g0 = await page.evaluate(() => MM.state.goo);
    await page.click('#collectBtn'); await page.waitForTimeout(100);
    const g1 = await page.evaluate(() => MM.state.goo);
    ok(g1 - g0 === await page.evaluate(() => MM.Habitat.TANK_CAP), 'habitat Goo is capped (got ' + (g1 - g0) + ' after 3 days away)');
    // themes locked by level
    ok(await page.locator('#themeChips .chip.locked').count() >= 4, 'higher themes locked at level 1');
    // missions: force one done, claim
    await page.evaluate(() => { const m = MM.state.missions[0]; m.progress = m.target; m.done = true; });
    await page.click('#nav [data-screen="missions"]'); await page.waitForTimeout(100);
    const before = await page.evaluate(() => MM.state.stats.missionsDone);
    await page.click('.mission .btn.gold');
    ok(await page.evaluate(() => MM.state.stats.missionsDone) === before + 1 && await page.evaluate(() => MM.state.missions.length) === 3, 'mission claimed and replaced');
    // trophies + share
    await page.click('#nav [data-screen="trophies"]'); await page.waitForTimeout(100);
    ok(await page.locator('.trophy').count() >= 30, '30+ trophies on the shelf (' + await page.locator('.trophy').count() + ')');
    await page.click('#shareLabBtn'); await page.waitForTimeout(200);
    const shared = await page.evaluate(() => navigator.clipboard.readText()).catch(() => '');
    ok(/I've discovered \d+\/\d+ monsters in MIX MONSTERS/.test(shared), 'Share My Lab text: ' + shared);
    // settings
    await page.click('#settingsBtn'); await page.waitForTimeout(100);
    await page.click('#setMotion');
    ok(await page.evaluate(() => document.body.classList.contains('reduce-motion')), 'reduced motion applies');
    await page.click('#setSkip');
    await page.reload(); await page.waitForTimeout(300);
    ok(await page.evaluate(() => MM.state.settings.reducedMotion && MM.state.settings.skipMix), 'settings saved');
    // break reminder
    await page.click('#playBtn', force); await page.waitForTimeout(200); await closeModals(page);
    await page.evaluate(() => MM._debugBreak());
    ok((await page.textContent('.modal')).includes('Time to stretch or grab some water'), 'healthy-play reminder shows');
    await page.click('[data-keep]');
    // reset needs two confirms
    await page.click('#settingsBtn'); await page.click('#resetBtn'); await page.click('[data-yes]'); await page.waitForTimeout(80);
    ok(await page.locator('[data-yes]').count() === 1, 'reset asks twice');
    await page.click('[data-yes]'); await page.waitForTimeout(600);
    ok(await page.evaluate(() => Object.keys(MM.state.discovered).length) === 4, 'reset clears progress');
    ok(errors.length === 0, 'no errors in book/shop/habitat/settings: ' + errors.join(' | '));
    await ctx.close();
  }

  /* ---- 6. Mini-games ---- */
  {
    const { ctx, page, errors } = await fresh(browser);
    await start(page);
    await page.evaluate(() => { ['steam_puff', 'mud_buddy', 'spark_bat', 'lava_pup', 'raindrop', 'dust_bunny'].forEach(i => MM.state.discovered[i] = 1); });
    await page.click('#nav [data-screen="games"]'); await page.waitForTimeout(100);
    ok(await page.locator('.gcard .btn:not([disabled])').count() === 3, 'all 3 games playable');
    // Goo Catch
    await page.locator('.gcard .btn').nth(0).click(); await page.locator('.pick-grid .tile').first().click(); await page.click('.modal .btn');
    await page.waitForTimeout(300);
    ok(await page.locator('#gameStage:not([hidden]) canvas').count() === 1, 'Goo Catch starts');
    for (let i = 0; i < 20; i++) { await page.keyboard.down(i % 2 ? 'ArrowLeft' : 'ArrowRight'); await page.waitForTimeout(120); await page.keyboard.up(i % 2 ? 'ArrowLeft' : 'ArrowRight'); }
    const t = await page.textContent('#gameTime');
    ok(parseInt(t.replace(/\D/g, '')) < 60, 'timer counts down: ' + t);
    await page.evaluate(() => MM.Games._end());
    ok((await page.textContent('.modal')).includes("Time's up"), 'Goo Catch game over');
    ok(await page.evaluate(() => MM.state.stats.played.catch) === 1, 'catch play counted');
    await page.click('[data-back]'); await closeModals(page);
    // Monster Match: find a pair
    await page.locator('.gcard .btn').nth(1).click(); await page.locator('.pick-grid .tile').first().click(); await page.click('.modal .btn');
    await page.waitForTimeout(3000);
    const ids = await page.$$eval('.mcard:not(.done)', cs => cs.map(c => c.dataset.id));
    const a = ids[0], j = ids.indexOf(a, 1);
    await page.locator('.mcard:not(.done)').nth(0).click(); await page.locator('.mcard:not(.done)').nth(j).click();
    await page.waitForTimeout(200);
    ok(parseInt((await page.textContent('#gameScore')).replace(/\D/g, '')) >= 100, 'match scores a pair');
    await page.evaluate(() => MM.Games._end()); await page.click('[data-back]'); await closeModals(page);
    // Mix Rush: answer correctly
    await page.locator('.gcard .btn').nth(2).click(); await page.locator('.pick-grid .tile').first().click(); await page.click('.modal .btn');
    await page.waitForTimeout(200);
    const name = await page.textContent('.rush p b');
    const parents = await page.evaluate(n => { const m = MM.MONSTER_LIST.find(x => x.name === n); return MM.PARENTS[m.id]; }, name);
    await page.click(`.opt[data-id="${parents[0]}"]`); await page.click(`.opt[data-id="${parents[1]}"]`);
    await page.waitForTimeout(100);
    ok(parseInt((await page.textContent('#gameScore')).replace(/\D/g, '')) >= 100, 'Mix Rush right answer scores');
    await page.evaluate(() => MM.Games._end());
    ok(await page.evaluate(() => MM.state.high.rush) >= 100, 'Mix Rush high score saved');
    await page.click('[data-back]');
    ok(errors.length === 0, 'no errors in games: ' + errors.join(' | '));
    await ctx.close();
  }

  /* ---- 7. Daily reward pauses, never resets; mystery is the same for everyone ---- */
  {
    const { ctx, page, errors } = await fresh(browser);
    await start(page);
    await page.evaluate(() => { MM.state.daily.last = '2020-01-01'; MM.state.daily.day = 3; MM.Storage.save(MM.state); });
    await page.reload(); await page.waitForTimeout(200);
    await page.click('#playBtn', force); await page.waitForTimeout(200);
    ok((await page.textContent('.modal')).includes('day 4 of 7'), 'after missing days the streak continues at day 4');
    await page.click('[data-claim]', force);
    const same = await page.evaluate(() => MM.Progress.mystery('2026-12-08').id === MM.Progress.mystery('2026-12-08').id);
    const days = await page.evaluate(() => new Set(['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07'].map(d => MM.Progress.mystery(d).id)).size);
    ok(same && days >= 4, 'mystery is fixed per date and changes over days (' + days + ' different in 7 days)');
    ok(errors.length === 0, 'no errors daily: ' + errors.join(' | '));
    await ctx.close();
  }

  /* ---- 8. Storage blocked: game still works ---- */
  {
    const { ctx, page, errors } = await fresh(browser, null, () => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); });
    await start(page);
    await page.click('.tile[data-id="fire"]'); await page.click('.tile[data-id="fire"]'); await page.waitForTimeout(2000);
    ok((await page.locator('.reveal h2').textContent().catch(() => '')) === 'Bonfire Bear', 'mixing works with storage blocked (Fire + Fire)');
    await closeModals(page);
    await page.click('#settingsBtn');
    ok((await page.textContent('#saveNote')).includes('blocked'), 'tells the player saving is blocked');
    ok(errors.length === 0, 'no errors with blocked storage: ' + errors.join(' | '));
    await ctx.close();
  }

  /* ---- 9. Opens straight from the file (no server) ---- */
  {
    const { ctx, page, errors } = await fresh(browser);
    await page.goto('file://' + path.resolve(__dirname, '../index.html'));
    await page.waitForTimeout(300);
    await page.click('#playBtn', force); await page.waitForTimeout(200);
    ok(await page.locator('.tile').count() >= 4, 'works from file:// (index.html)');
    ok(errors.length === 0, 'no errors on file://: ' + errors.join(' | '));
    await ctx.close();
  }

  /* ---- 10. Every screen on many devices: no sideways scroll, lab fits, tap sizes ---- */
  const DEVICES = [
    ['iPhone SE', devices['iPhone SE']], ['iPhone 13', devices['iPhone 13']], ['Pixel 7', devices['Pixel 7']],
    ['iPad Mini', devices['iPad Mini']], ['iPad landscape', devices['iPad Mini landscape']],
    ['Chromebook 1366x768', { viewport: { width: 1366, height: 768 } }], ['Laptop 1280x720', { viewport: { width: 1280, height: 720 } }],
    ['Desktop 1920x1080', { viewport: { width: 1920, height: 1080 } }]
  ];
  for (const [name, opts] of DEVICES) {
    const { ctx, page, errors } = await fresh(browser, opts);
    await start(page);
    // give a mid-game collection so the shelf is full
    await page.evaluate(() => { MM.MONSTER_LIST.slice(0, 60).forEach(m => MM.state.discovered[m.id] = 1); MM.state.level = 6; MM.Lab.renderShelf(); });
    for (const s of ['lab', 'book', 'habitat', 'games', 'shop', 'missions', 'trophies', 'settings', 'parents', 'title']) {
      await page.evaluate(s => MM.UI.show(s), s); await page.waitForTimeout(120);
      const wide = await page.evaluate(() => { const sc = document.querySelector('.screen.active'); return sc.scrollWidth - sc.clientWidth; });
      ok(wide <= 1, name + ' ' + s + ': no sideways scroll (' + wide + 'px)');
      if (s === 'lab') {
        const L = await page.evaluate(() => {
          const r = id => document.getElementById(id).getBoundingClientRect();
          const shelf = document.querySelector('.shelf-wrap').getBoundingClientRect(), slots = document.querySelector('.slots').getBoundingClientRect(), msg = r('labMsg'), c = r('cauldron'), nav = r('nav');
          const sc = document.querySelector('.screen.active');
          return { overlapShelf: c.bottom - shelf.top, overlapMsg: msg.bottom - slots.top, scroll: sc.scrollHeight - sc.clientHeight, cw: c.width, shelfBottom: shelf.bottom, navTop: nav.top, navVisible: getComputedStyle(document.getElementById('nav')).display !== 'none' };
        });
        ok(L.overlapShelf <= 2, name + ' lab: cauldron does not cover the shelf (' + Math.round(L.overlapShelf) + ')');
        ok(L.overlapMsg <= 2, name + ' lab: slots do not cover the message (' + Math.round(L.overlapMsg) + ')');
        ok(L.scroll <= 2, name + ' lab fits one screen (' + L.scroll + 'px extra)');
        ok(L.cw >= 110, name + ' lab: cauldron big enough (' + Math.round(L.cw) + 'px)');
        const small = await page.evaluate(() => Array.from(document.querySelectorAll('#app button')).filter(b => b.offsetParent && b.getBoundingClientRect().width > 0).map(b => { const r = b.getBoundingClientRect(); return [b.className || b.id || b.textContent.trim().slice(0, 12), Math.round(Math.min(r.width, r.height))]; }).filter(x => x[1] < 48));
        ok(small.length === 0, name + ' lab: all buttons at least 48px: ' + JSON.stringify(small.slice(0, 5)));
        await page.screenshot({ path: path.join(process.env.SHOTS || '/tmp', 'mm-' + name.replace(/\W+/g, '_') + '-lab.png') });
      }
    }
    ok(errors.length === 0, name + ': no console errors: ' + errors.join(' | '));
    await ctx.close();
  }

  /* ---- 11. Legendary / secret reveal is extra epic ---- */
  {
    const { ctx, page } = await fresh(browser);
    await start(page);
    await page.evaluate(() => { MM.state.discovered.steam_puff = 1; MM.state.settings.skipMix = true; MM.state.seenMixAnim = true; MM.Lab.mix('steam_puff', 'steam_puff'); });
    await page.waitForTimeout(300); // reveal comes after the 0.14s wind-up
    ok(await page.locator('.modal-back.reveal.secret').count() === 1 && (await page.textContent('.new-banner')) === 'SECRET MONSTER!', 'secret self-mix gets the special reveal');
    await page.waitForTimeout(700);
    ok(await page.locator('.toast').count() === 0, 'trophy toasts wait until the reveal is closed');
    await closeModals(page); await page.waitForTimeout(800);
    ok(await page.locator('.toast').count() === 1, 'trophy toast shows after the reveal closes');
    await ctx.close();
  }

  await browser.close();
  console.log((fail ? 'FAILED ' : 'PASSED ') + pass + '/' + (pass + fail) + ' browser checks');
  process.exit(fail ? 1 : 0);
})();
