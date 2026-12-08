/* Tests for the 10 polish details (game feel, saves, UI, assets, itch).
   1. Serve the site:   python3 -m http.server 8765   (from the repo root)
   2. Run:              node mix-monsters/tests/polish-test.js            */
const { chromium, devices } = require('playwright');
const { execFileSync } = require('child_process');
const path = require('path');
const BASE = process.env.BASE || 'http://localhost:8765/mix-monsters/';
const KEY = 'mixMonsters.save.v1';
let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log('FAIL: ' + msg); } }
const force = { force: true };
const wait = ms => new Promise(r => setTimeout(r, ms));

async function fresh(browser, opts) {
  const ctx = await browser.newContext(opts || { viewport: { width: 1366, height: 768 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  return { ctx, page, errors };
}
async function start(page, reload) {
  if (!reload) await page.goto(BASE); else await page.reload();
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

  /* ---- 1-4. Game feel ---- */
  {
    const { ctx, page, errors } = await fresh(browser);
    await start(page);
    // 1. Screen shake: moves only #main, then returns EXACTLY to rest.
    await page.evaluate(() => MM.UI.shake(1));
    await page.waitForTimeout(80);
    ok((await page.evaluate(() => document.getElementById('main').style.transform)).includes('translate'), 'shake moves the screen');
    await page.waitForTimeout(900);
    ok(await page.evaluate(() => document.getElementById('main').style.transform) === '', 'shake returns exactly to rest within 1s');
    await page.evaluate(() => { MM.state.settings.shake = 0; MM.UI.shake(1); });
    await page.waitForTimeout(80);
    ok(await page.evaluate(() => document.getElementById('main').style.transform) === '', 'shake 0% = no shake');
    await page.evaluate(() => { MM.state.settings.shake = 100; MM.state.settings.reducedMotion = true; MM.UI.shake(1); });
    await page.waitForTimeout(80);
    ok(await page.evaluate(() => document.getElementById('main').style.transform) === '', 'reduced motion = no shake');
    await page.evaluate(() => { MM.state.settings.reducedMotion = false; });

    // 2. Wind-up before a legendary reveal: saved at once, picture after ~0.14s.
    const r = await page.evaluate(async () => {
      MM.state.settings.skipMix = true; MM.state.seenMixAnim = true;
      MM.state.discovered.storm_puff = 1; MM.state.discovered.volcano_vic = 1; delete MM.state.discovered.thunder_dragon;
      MM.Lab.mix('storm_puff', 'volcano_vic');
      await new Promise(r => setTimeout(r, 40)); // skip-mix finishes on the next tick
      const savedNow = !!MM.state.discovered.thunder_dragon;
      const windup = document.getElementById('cauldron').classList.contains('windup');
      const revealNow = !!document.querySelector('.reveal');
      await new Promise(r => setTimeout(r, 300));
      return { savedNow, windup, revealNow, revealLater: !!document.querySelector('.reveal.legendary'), windupGone: !document.getElementById('cauldron').classList.contains('windup') };
    });
    ok(r.savedNow, 'legendary is saved at once');
    ok(r.windup && !r.revealNow, 'cauldron winds up before the reveal');
    ok(r.revealLater && r.windupGone, 'legendary reveal opens after the wind-up (under 0.3s)');
    await closeModals(page);
    // Common finds have no wind-up delay.
    ok(await page.evaluate(async () => { MM.state.discovered.fire = 1; MM.state.discovered.water = 1; delete MM.state.discovered.steam_puff; MM.Lab.mix('fire', 'water'); await new Promise(r => setTimeout(r, 40)); return !!document.querySelector('.reveal'); }), 'common reveal has no wind-up wait');
    await closeModals(page);

    // 3. Goo counts up with a +N pop and lands on the exact number.
    const g0 = await page.evaluate(() => { MM.Progress.giveGoo(50); return { pop: !!document.querySelector('.goo-pop'), txt: document.getElementById('gooCount').textContent, goo: MM.state.goo }; });
    ok(g0.pop, '+N pop appears next to the Goo counter');
    ok(parseInt(g0.txt, 10) < g0.goo, 'Goo counts up instead of jumping');
    await page.waitForTimeout(1100);
    ok(await page.evaluate(() => document.getElementById('gooCount').textContent === String(MM.state.goo)), 'Goo counter ends on the exact amount');
    ok(await page.evaluate(() => { MM.state.goo -= 20; MM.UI.updateHeader(); return document.getElementById('gooCount').textContent === String(MM.state.goo); }), 'spending Goo updates at once');

    // 4. Flashes: at most 3 per second, gentle mode uses a soft tint.
    const fl = await page.evaluate(async () => {
      const f = document.getElementById('flash'); let n = 0;
      // Each record's new value is the next record's old value (the last one's is the
      // current class). Count only real starts: a class without "go" becoming "go".
      const mo = new MutationObserver(recs => recs.forEach((r, i) => {
        const now = i + 1 < recs.length ? recs[i + 1].oldValue : r.target.getAttribute('class');
        if (/\bgo\b/.test(now || '') && !/\bgo\b/.test(r.oldValue || '')) n++;
      }));
      mo.observe(f, { attributes: true, attributeOldValue: true, attributeFilter: ['class'] });
      await new Promise(r => setTimeout(r, 1100));
      for (let i = 0; i < 10; i++) MM.UI.flash(true);
      await new Promise(r => setTimeout(r, 50)); mo.disconnect();
      await new Promise(r => setTimeout(r, 1100));
      MM.state.settings.calmFlash = true; MM.UI.flash(true);
      return { n, calm: f.className };
    });
    ok(fl.n === 3, 'no more than 3 flashes a second (got ' + fl.n + ')');
    ok(fl.calm.includes('calm'), 'gentle flashes use the soft tint');

    // Settings controls exist and work.
    await page.click('#settingsBtn', force);
    await page.waitForTimeout(200);
    await page.fill('#setShake', '50').catch(() => {});
    await page.evaluate(() => { const s = document.getElementById('setShake'); s.value = '50'; s.dispatchEvent(new Event('input')); });
    ok(await page.evaluate(() => MM.state.settings.shake === 50 && document.getElementById('shakeVal').textContent === '50%'), 'shake slider saves 50%');
    ok(await page.evaluate(() => JSON.parse(localStorage.getItem('mixMonsters.save.v1')).settings.shake === 50), 'shake setting is saved');
    const hs = await page.evaluate(() => ['#setShake', '#setCalm', '#backupBtn', '#restoreBtn'].map(s => document.querySelector(s).closest('label, button').getBoundingClientRect().height));
    ok(hs.every(h => h >= 48), 'new settings rows are at least 48px tall: ' + hs.join(','));
    ok(errors.length === 0, 'game feel: no console errors: ' + errors.join(' | '));
    await ctx.close();
  }

  /* ---- 5. Save system: version, backup copy, damaged save, newer save ---- */
  {
    const { ctx, page, errors } = await fresh(browser);
    await start(page);
    await page.evaluate(() => { MM.state.discovered.steam_puff = 1; MM.state.goo = 123; MM.Storage.save(MM.state); MM.state.goo = 124; MM.Storage.save(MM.state); });
    const keys = await page.evaluate(k => ({ main: JSON.parse(localStorage.getItem(k)), bak: JSON.parse(localStorage.getItem(k + '.bak')) }), KEY);
    ok(keys.main.v === 2 && keys.main.goo === 124, 'save has version 2');
    ok(keys.bak && keys.bak.goo === 123, 'previous save kept as a backup copy');
    // Damage the main save (half-written): the backup loads and the player is told.
    const crash = () => page.evaluate(() => MM.Storage.lock()); // like a crash: no exit-save
    await crash();
    await page.evaluate(k => localStorage.setItem(k, '{"v":2,"discovered":{"fi'), KEY);
    await page.reload(); await page.waitForTimeout(500);
    ok(await page.evaluate(() => MM.state.goo >= 123 && MM.state.goo < 200 && !!MM.state.discovered.steam_puff), 'damaged save falls back to the backup (123 Goo + trophy rewards)');
    ok(await page.evaluate(() => MM.Storage.status() === 'restored'), 'status says restored');
    await page.waitForTimeout(100);
    ok((await page.textContent('#toasts')).includes('backup copy'), 'player is told the backup was loaded');
    // Old version-1 save: migrated, nothing lost.
    await crash();
    await page.evaluate(k => { const d = JSON.parse(localStorage.getItem(k + '.bak')); d.v = 1; delete d.settings.shake; delete d.settings.calmFlash; d.settings.reducedMotion = false; localStorage.setItem(k, JSON.stringify(d)); }, KEY);
    await page.reload(); await page.waitForTimeout(400);
    ok(await page.evaluate(() => MM.state.v === 2 && MM.state.settings.shake === 100 && MM.state.settings.calmFlash === false && MM.state.goo >= 123 && !!MM.state.discovered.steam_puff), 'version-1 save migrates to version 2');
    // Save from a NEWER game: never overwritten.
    await crash();
    await page.evaluate(k => { const d = JSON.parse(localStorage.getItem(k)); d.v = 99; d.goo = 999; localStorage.setItem(k, JSON.stringify(d)); }, KEY);
    await page.reload(); await page.waitForTimeout(400);
    await page.evaluate(() => { MM.state.goo = 1; MM.Storage.save(MM.state); });
    ok(await page.evaluate(k => JSON.parse(localStorage.getItem(k)).goo === 999 && MM.Storage.status() === 'newer', KEY), 'newer save is not overwritten');
    await page.evaluate(() => MM.UI.show('settings'));
    ok((await page.textContent('#saveNote')).includes('newer version'), 'settings explains the newer save');
    ok(errors.length === 0, 'save: no console errors: ' + errors.join(' | '));
    await ctx.close();
  }

  /* ---- 6. Backup codes: copy and restore on "another device" ---- */
  {
    const a = await fresh(browser);
    await start(a.page);
    const code = await a.page.evaluate(() => { ['steam_puff', 'mud_buddy', 'spark_bat'].forEach(id => MM.state.discovered[id] = 1); MM.state.goo = 321; MM.state.owned.hat_party = 1; MM.Storage.save(MM.state); return { code: MM.Storage.exportCode(MM.state), n: MM.countDiscovered(MM.state) }; });
    await a.page.evaluate(() => MM.UI.show('settings'));
    await a.page.click('#backupBtn', force); await a.page.waitForTimeout(200);
    ok((await a.page.inputValue('.code-box')) === code.code, 'Back up my lab shows the code');
    ok(code.code.startsWith('MIXMON2:') && !/@|name/i.test(Buffer.from(code.code.slice(8), 'base64').toString().replace(/"name"/g, '')), 'code starts with MIXMON2: and holds no personal info');
    await a.ctx.close();

    const b = await fresh(browser, devices['iPhone 13']);
    await start(b.page);
    await b.page.evaluate(() => MM.UI.show('settings'));
    await b.page.click('#restoreBtn', force); await b.page.waitForTimeout(200);
    await b.page.fill('.code-box', 'hello'); await b.page.click('[data-go]', force); await b.page.waitForTimeout(100);
    ok((await b.page.textContent('[data-err]')).includes('does not look like'), 'wrong text is refused with a message');
    await b.page.fill('.code-box', code.code.slice(0, 60)); await b.page.click('[data-go]', force); await b.page.waitForTimeout(100);
    ok((await b.page.textContent('[data-err]')).includes('damaged'), 'cut-off code is refused with a message');
    ok(await b.page.evaluate(() => MM.state.goo !== 321), 'refused codes change nothing');
    await b.page.fill('.code-box', '  ' + code.code + '\n'); await b.page.click('[data-go]', force); await b.page.waitForTimeout(200);
    ok((await b.page.textContent('.modal-back')).includes(code.n + ' monsters'), 'confirm shows what the backup holds');
    await Promise.all([b.page.waitForNavigation(), b.page.click('[data-yes]', force)]);
    await b.page.waitForTimeout(400);
    ok(await b.page.evaluate(n => MM.state.goo >= 321 && MM.state.goo < 400 && MM.countDiscovered(MM.state) === n && !!MM.state.owned.hat_party, code.n), 'restored lab matches on the other device (phone; Goo can grow by trophy rewards)');
    ok(b.errors.length === 0, 'backup codes: no console errors: ' + b.errors.join(' | '));
    await b.ctx.close();
  }

  /* ---- 7. Pause menu in mini-games ---- */
  {
    const { ctx, page, errors } = await fresh(browser);
    await start(page);
    await page.evaluate(() => { MM.UI.show('games'); MM.Games.start('catch', 'fire', null); });
    await page.waitForTimeout(300);
    await page.click('#gamePause', force); await page.waitForTimeout(100);
    ok(await page.locator('.modal-back').count() === 1 && (await page.textContent('.modal-back')).includes('Paused'), 'Pause button opens the pause menu');
    const t1 = await page.evaluate(() => MM.Games._game().time);
    await page.waitForTimeout(1000);
    ok(await page.evaluate(t => MM.Games._game().time === t, t1), 'clock stops while paused');
    await page.click('[data-go]', force); await page.waitForTimeout(600);
    ok(await page.evaluate(t => MM.Games._game().time < t && !document.querySelector('.modal-back'), t1), 'Keep playing resumes the clock');
    await page.keyboard.press('Escape'); await page.waitForTimeout(100);
    ok(await page.locator('.modal-back').count() === 1, 'Esc pauses');
    await page.keyboard.press('Escape'); await page.waitForTimeout(200);
    ok(await page.locator('.modal-back').count() === 0, 'Esc again resumes (does not pause again)');
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); });
    await page.waitForTimeout(100);
    ok(await page.locator('.modal-back').count() === 1, 'switching tabs pauses the game');
    await page.click('[data-quit]', force); await page.waitForTimeout(200);
    ok(await page.evaluate(() => !MM.Games._game() && document.getElementById('gameStage').hidden), 'Quit game from the pause menu');
    ok(errors.length === 0, 'pause: no console errors: ' + errors.join(' | '));
    await ctx.close();
  }

  /* ---- 8. Keyboard focus lands on the new screen ---- */
  {
    const { ctx, page } = await fresh(browser);
    await start(page);
    await page.focus('#nav [data-screen="book"]');
    await page.keyboard.press('Enter'); await page.waitForTimeout(200);
    ok(await page.evaluate(() => document.getElementById('screen-book').contains(document.activeElement)), 'keyboard: focus moves into the Book screen');
    await page.mouse.click(5, 300);
    await page.click('#nav [data-screen="shop"]'); await page.waitForTimeout(200);
    ok(await page.evaluate(() => !document.getElementById('screen-shop').contains(document.activeElement)), 'mouse: focus is not moved (no surprise outlines)');
    await ctx.close();
  }

  /* ---- 9. Icons, manifest and share picture ---- */
  {
    const { ctx, page, errors } = await fresh(browser);
    await page.goto(BASE); await page.waitForTimeout(300);
    const man = await page.evaluate(async () => { const r = await fetch(document.querySelector('link[rel=manifest]').href); return r.json(); });
    ok(man.name === 'MIX MONSTERS' && man.icons.length === 3, 'manifest loads with 3 icons');
    const sizes = await page.evaluate(async () => {
      const list = ['icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png', 'icons/cover-1200x630.png', 'icons/itch-cover-630x500.png'];
      return Promise.all(list.map(src => new Promise(res => { const i = new Image(); i.onload = () => res(src + ' ' + i.naturalWidth + 'x' + i.naturalHeight); i.onerror = () => res(src + ' MISSING'); i.src = src; })));
    });
    const want = ['192x192', '512x512', '512x512', '180x180', '32x32', '1200x630', '630x500'];
    ok(sizes.every((s, i) => s.endsWith(want[i])), 'all icons load at the right size: ' + sizes.join(', '));
    ok(await page.evaluate(() => !!document.querySelector('link[rel=apple-touch-icon]') && !!document.querySelector('meta[property="og:image"]')), 'home-screen icon and share picture tags');
    ok(errors.length === 0, 'icons: no console errors: ' + errors.join(' | '));
    await ctx.close();
  }

  /* ---- 10. itch.io build passes its checks ---- */
  {
    let out = '', code = 0;
    try { out = execFileSync('python3', [path.join(__dirname, '..', 'tools', 'build-itch.py')]).toString(); } catch (e) { code = e.status; out = String(e.stdout); }
    ok(code === 0 && out.includes('all passed'), 'itch.io build checks pass: ' + out.trim().split('\n').pop());
    // The built copy runs on its own (as it would inside itch's frame).
    const { ctx, page, errors } = await fresh(browser);
    await page.goto(BASE + 'dist/itch/index.html'); await page.waitForTimeout(400);
    await page.click('#playBtn', force); await page.waitForTimeout(300);
    ok(await page.evaluate(() => !!(window.MM && MM.state && document.querySelector('.screen.active'))), 'itch build starts and plays');
    ok(errors.length === 0, 'itch build: no console errors: ' + errors.join(' | '));
    await ctx.close();
  }

  await browser.close();
  console.log((fail ? 'FAILED ' : 'PASSED ') + pass + '/' + (pass + fail) + ' polish checks');
  process.exit(fail ? 1 : 0);
})();
