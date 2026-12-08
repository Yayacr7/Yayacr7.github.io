/* =====================================================================
   MIX MONSTERS - main.js
   Starts the game: title screen, navigation, missions and trophy
   screens, settings, daily reward, tutorial, healthy-play reminder and
   "Share My Lab".
   ===================================================================== */
window.MM = window.MM || {};

(function () {
  var $ = MM.UI.$, el = MM.UI.el, esc = MM.UI.esc;
  var BREAK_AFTER = 25 * 60; // seconds of active play
  var played = 0;

  /* ---------------- start ---------------- */
  function boot() {
    MM.state = MM.Storage.load();
    var s = MM.state;
    // Make sure every element you have the level for is unlocked.
    MM.ELEMENT_ORDER.forEach(function (e) { if (MM.ELEMENTS[e].unlock <= s.level && !s.discovered[e]) s.discovered[e] = Date.now(); });
    MM.Progress.fillMissions();
    MM.Habitat.tick();
    applySettings();
    MM.UI.fxInit();
    if (MM.Scene && MM.Scene.init) MM.Scene.init();
    if (MM.Cinema && MM.Cinema.init) MM.Cinema.init();
    MM.Lab.init(); MM.Book.init(); MM.Habitat.init(); MM.Games.init(); MM.Shop.init();
    MM.UI.register('missions', { show: renderMissions });
    MM.UI.register('trophies', { show: renderTrophies });
    MM.UI.register('settings', { show: renderSettings });
    MM.UI.register('title', { show: renderTitle });
    wireNav();
    wireSettings();
    MM.UI.updateHeader();
    MM.UI.updateBadges();
    MM.Progress.checkAchievements();
    MM.Storage.save(s);
    MM.UI.show('title');
    if (MM.Storage.status() === 'restored') MM.UI.toast('Your last save was damaged, so we loaded the backup copy.', '💾', true);
    if (MM.Storage.status() === 'newer') MM.UI.toast('A newer version saved here. Reload the page to keep your progress safe.', '💾', true);
    setInterval(breakTimer, 10000);
    window.addEventListener('pagehide', function () { MM.Habitat.tick(); MM.Storage.save(MM.state); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) { MM.Habitat.tick(); MM.Storage.save(MM.state); } });
  }

  function wireNav() {
    document.querySelectorAll('[data-screen]').forEach(function (b) {
      b.addEventListener('click', function () { if (!MM.Lab.isBusy()) MM.UI.show(b.dataset.screen); });
    });
    // Arrow keys move between menu buttons.
    $('nav').addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      var bs = Array.prototype.slice.call(document.querySelectorAll('#nav button'));
      var i = bs.indexOf(document.activeElement); if (i < 0) return;
      var d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : -1;
      bs[(i + d + bs.length) % bs.length].focus(); e.preventDefault();
    });
    $('playBtn').onclick = play;
    $('logoBtn').onclick = function () { MM.UI.show('title'); };
    $('settingsBtn').onclick = function () { MM.UI.show('settings'); };
    $('titleSettings').onclick = function () { MM.UI.show('settings'); };
    $('parentsBack').onclick = function () { MM.UI.show(started ? 'settings' : 'title'); };
    $('shareLabBtn').onclick = shareLab;
  }

  var started = false;
  function play() {
    MM.Audio.ensure();
    MM.Audio.play('levelup');
    MM.Audio.refresh();
    started = true;
    MM.UI.show('lab');
    var after = function () { if (!MM.state.tutorialDone) tutorial(); };
    if (MM.Progress.dailyWaiting()) dailyModal(after); else after();
  }

  /* ---------------- title ---------------- */
  function renderTitle() {
    var bg = $('titleBg'); bg.innerHTML = '';
    var ids = MM.MONSTER_LIST.filter(function (m) { return MM.state.discovered[m.id]; }).map(function (m) { return m.id; });
    ['steam_puff', 'spark_bat', 'mud_buddy', 'raindrop'].forEach(function (x) { if (ids.length < 8) ids.push(x); });
    ids.sort(function () { return Math.random() - 0.5; });
    var spots = [[6, 8], [78, 6], [4, 62], [82, 60], [18, 82], [66, 84], [40, 4], [88, 34]];
    ids.slice(0, 8).forEach(function (id, i) {
      var known = MM.state.discovered[id];
      var im = MM.Render.img(id, 110, { silhouette: !known, className: 'tmon' });
      im.style.left = spots[i][0] + '%'; im.style.top = spots[i][1] + '%';
      im.style.animationDelay = (i * 0.4) + 's';
      im.style.width = im.style.height = (70 + (i % 3) * 20) + 'px';
      bg.appendChild(im);
    });
    if (MM.Cinema && MM.Cinema.title) MM.Cinema.title(bg);
  }

  /* ---------------- daily reward ---------------- */
  function dailyModal(after) {
    var w = MM.Progress.dailyWaiting();
    var html = '<div class="pot-mini" aria-hidden="true">🎁</div><h2>Welcome back!</h2><p>Daily visit reward, day ' + (w.day + 1) + ' of 7</p><div class="streak" style="margin:10px 0">';
    MM.DAILY_REWARDS.forEach(function (a, i) { html += '<div class="sday' + (i < w.day ? ' got' : '') + (i === w.day ? ' next' : '') + '">Day ' + (i + 1) + '<br>' + a + '</div>'; });
    html += '</div><p class="tiny">Missed a day? No problem. Your streak only pauses.</p><div class="row"><button class="btn gold" data-claim data-autofocus>Claim +' + w.amount + ' Goo</button></div>';
    var m = MM.UI.modal({ html: html, noClose: true, label: 'Daily reward' });
    m.box.querySelector('[data-claim]').onclick = function () {
      MM.Progress.claimDaily(); MM.Audio.play('coin'); MM.UI.bumpGoo();
      var c = MM.UI.centerOf(m.box); MM.UI.confetti(c.x, c.y, 50, ['#5fd34a', '#ffd23f', '#ffffff']);
      m.close(); MM.UI.updateBadges(); if (after) after();
    };
  }

  /* ---------------- tutorial (3 picture steps) ---------------- */
  function tutorial() {
    var step = 0;
    var node = el('div');
    var img = function (id, sil) { return '<img alt="" src="' + MM.Render.url(id, 76, { silhouette: sil }) + '">'; };
    var steps = [
      { pic: img('fire') + '<span class="op">+</span>' + img('water') + '<span class="op">→</span><span class="pot-mini">🫕</span>', text: 'Drag <b>Fire</b> and <b>Water</b> into the cauldron...' },
      { pic: '<span class="pot-mini">🫕</span><span class="op">→</span>' + img('steam_puff') + '<span class="pot-mini">✨</span>', text: '<b>WHOA!</b> A brand-new monster!' },
      { pic: img('spark_bat', true) + img('cloud_whale', true) + img('phoenix', true), text: 'Mix everything. Find all <b>' + MM.MONSTER_LIST.length + '</b>!' }
    ];
    var m = MM.UI.modal({ node: node, label: 'How to play', onClose: function () { MM.state.tutorialDone = true; MM.Storage.save(MM.state); MM.Lab.renderShelf(); } });
    function draw() {
      var st = steps[step];
      node.innerHTML = '<div class="tut-pics">' + st.pic + '</div><p style="font-size:1.3rem">' + st.text + '</p><div class="tut-dots">' +
        steps.map(function (_, i) { return '<i class="' + (i === step ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
        '<div class="row"><button class="btn" data-next data-autofocus>' + (step < 2 ? 'Next →' : "Let's mix!") + '</button></div>';
      node.querySelector('[data-next]').onclick = function () { MM.Audio.play('tap'); if (step < 2) { step++; draw(); } else m.close(); };
      setTimeout(function () { var b = node.querySelector('[data-next]'); if (b) b.focus(); }, 20);
    }
    draw();
  }

  /* ---------------- missions ---------------- */
  var MISSION_ICON = { discoverEl: '🔬', discover: '🧪', mix: '🌀', score: '🎮', place: '🏡', collect: '🫙', tap: '💕', play: '🕹️' };
  function renderMissions() {
    var s = MM.state, list = $('missionList'); list.innerHTML = '';
    MM.Progress.event('place'); // refresh state-based missions
    s.missions.forEach(function (m, i) {
      var d = el('div', 'mission' + (m.done ? ' done' : ''));
      var pct = Math.min(100, m.progress / m.target * 100);
      d.innerHTML = '<span class="mi" aria-hidden="true">' + (MISSION_ICON[m.type] || '🎯') + '</span><div class="mt">' + esc(m.text) +
        '<div class="tiny">' + Math.min(m.progress, m.target) + ' / ' + m.target + ' · Reward: ' + m.reward + ' Goo + ' + m.xp + ' XP</div>' +
        '<div class="bar" role="progressbar" aria-valuenow="' + Math.round(pct) + '" aria-valuemin="0" aria-valuemax="100"><div style="width:' + pct + '%"></div></div></div>';
      if (m.done) {
        var b = el('button', 'btn gold', 'Claim!');
        b.onclick = function () {
          var c = MM.UI.centerOf(b);
          MM.Progress.claimMission(i); MM.Audio.play('coin'); MM.UI.bumpGoo(); MM.UI.confetti(c.x, c.y, 40);
          renderMissions(); MM.UI.updateBadges(); MM.UI.flushLevelUps();
        };
        d.appendChild(b);
      }
      list.appendChild(d);
    });
    var row = $('streakRow'); row.innerHTML = '';
    var w = MM.Progress.dailyWaiting();
    MM.DAILY_REWARDS.forEach(function (a, i) {
      row.appendChild(el('div', 'sday' + (i < s.daily.day ? ' got' : '') + (i === s.daily.day ? ' next' : ''), 'Day ' + (i + 1) + '<br>' + a));
    });
    var oldBtn = $('dailyClaimBtn'); if (oldBtn) oldBtn.remove();
    if (w) {
      var b = el('button', 'btn gold', 'Claim today\'s ' + w.amount + ' Goo');
      b.id = 'dailyClaimBtn'; b.style.marginTop = '8px';
      b.onclick = function () { MM.Progress.claimDaily(); MM.Audio.play('coin'); MM.UI.bumpGoo(); renderMissions(); MM.UI.updateBadges(); };
      row.parentNode.insertBefore(b, row.nextSibling);
    }
    MM.UI.updateBadges();
  }

  /* ---------------- trophies ---------------- */
  function renderTrophies() {
    var s = MM.state, g = $('trophyGrid'); g.innerHTML = '';
    var got = 0;
    MM.ACHIEVEMENTS.forEach(function (a) {
      var has = !!s.achievements[a.id]; if (has) got++;
      var d = el('div', 'trophy' + (has ? '' : ' locked'));
      d.innerHTML = '<span class="ti" aria-hidden="true">' + a.icon + '</span><span class="tn">' + esc(a.name) + (has ? ' ✓' : '') + '</span><span class="td">' + esc(a.desc) + '</span>';
      d.setAttribute('aria-label', a.name + (has ? ', earned. ' : ', not earned yet. ') + a.desc);
      g.appendChild(d);
    });
    $('trophyCount').textContent = got + ' / ' + MM.ACHIEVEMENTS.length + ' trophies';
  }

  /* ---------------- share ---------------- */
  function shareLab() {
    var s = MM.state, have = MM.countDiscovered(s), total = MM.MONSTER_LIST.length;
    var best = null, order = ['secret', 'legendary', 'epic', 'rare', 'common'];
    order.some(function (r) {
      var list = MM.MONSTER_LIST.filter(function (m) { return s.discovered[m.id] && m.rarity === r && !m.starter; });
      if (list.length) { best = list.sort(function (a, b) { return s.discovered[b.id] - s.discovered[a.id]; })[0]; return true; }
      return false;
    });
    var text = "I've discovered " + have + '/' + total + ' monsters in MIX MONSTERS';
    if (best) text += ', including the ' + (best.rarity === 'common' ? '' : best.rarity.toUpperCase() + ' ') + best.name + ' ' + MM.ELEMENTS[best.element].icon + ' Can you find it?';
    else text += '! Can you beat me?';
    s.stats.shares++;
    MM.Progress.checkAchievements();
    MM.Storage.saveSoon(s);
    MM.UI.copyText(text, 'Copied! Paste it to a friend.');
  }

  /* ---------------- settings ---------------- */
  function applySettings() {
    var st = MM.state.settings;
    document.body.classList.toggle('reduce-motion', !!st.reducedMotion);
    document.body.classList.toggle('no-fancy', st.fancy === false);
  }
  function renderSettings() {
    var st = MM.state.settings;
    $('setMusic').checked = st.music; $('setSound').checked = st.sound; $('setVolume').value = st.volume;
    $('setRead').checked = st.readAloud; $('setMotion').checked = st.reducedMotion; $('setSkip').checked = st.skipMix;
    $('setShake').value = st.shake; $('shakeVal').textContent = st.shake + '%'; $('setShake').disabled = st.reducedMotion;
    $('setCalm').checked = st.calmFlash;
    $('setFancy').checked = st.fancy !== false;
    $('saveNote').textContent = MM.Storage.status() === 'newer'
      ? 'This browser has a save from a newer version of MIX MONSTERS, so this page will not save over it. Reload the page to get the newest game.'
      : MM.Storage.isAvailable()
      ? 'Your progress saves automatically on this device only, with a backup copy. Use "Back up my lab" to move it to another device.'
      : 'Saving is blocked in this browser, so progress will be lost when you close the page. Use "Back up my lab" to keep a code.';
  }
  /* ---------------- backup codes ---------------- */
  function backupModal() {
    MM.Storage.save(MM.state);
    var code = MM.Storage.exportCode(MM.state);
    var n = MM.countDiscovered(MM.state);
    var m = MM.UI.modal({ label: 'Back up my lab', html:
      '<div class="pot-mini" aria-hidden="true">💾</div><h2>Back up my lab</h2>' +
      '<p>This code holds your whole lab: ' + n + ' monsters, ' + MM.state.goo + ' Goo, items and trophies. It has no name or personal info.</p>' +
      '<textarea class="code-box" readonly aria-label="Backup code"></textarea>' +
      '<p class="tiny">Keep it somewhere safe (like a note). On another device, open Settings → Restore a backup and paste it.</p>' +
      '<div class="row"><button class="btn ghost" data-ok>Close</button><button class="btn" data-copy data-autofocus>📋 Copy code</button></div>' });
    var ta = m.box.querySelector('textarea'); ta.value = code;
    m.box.querySelector('[data-ok]').onclick = m.close;
    m.box.querySelector('[data-copy]').onclick = function () { MM.UI.copyText(code, 'Backup code copied! Keep it safe.'); };
  }
  function restoreModal() {
    var m = MM.UI.modal({ label: 'Restore a backup', html:
      '<div class="pot-mini" aria-hidden="true">📥</div><h2>Restore a backup</h2>' +
      '<p>Paste a backup code. It will <b>replace</b> the lab on this device.</p>' +
      '<textarea class="code-box" aria-label="Paste your backup code" placeholder="MIXMON2:..." data-autofocus></textarea>' +
      '<p class="tiny err" data-err role="alert"></p>' +
      '<div class="row"><button class="btn ghost" data-ok>Cancel</button><button class="btn" data-go>Restore</button></div>' });
    var ta = m.box.querySelector('textarea');
    m.box.querySelector('[data-ok]').onclick = m.close;
    m.box.querySelector('[data-go]').onclick = function () {
      var r = MM.Storage.importCode(ta.value);
      if (!r.ok) { m.box.querySelector('[data-err]').textContent = r.error; MM.Audio.play('wrong'); return; }
      var n = MM.countDiscovered(r.state);
      m.close();
      MM.UI.confirmBox('Replace this lab?', 'The backup has ' + n + ' monsters and ' + r.state.goo + ' Goo. The lab on this device will be replaced.', 'Yes, restore', function () {
        MM.Storage.clear();
        MM.Storage.save(r.state);
        MM.Storage.lock();
        MM.Render.clearCache();
        location.reload();
      });
    };
  }

  function wireSettings() {
    var st = function () { return MM.state.settings; };
    var save = function () { MM.Storage.save(MM.state); applySettings(); MM.Audio.refresh(); };
    $('setMusic').onchange = function (e) { st().music = e.target.checked; save(); };
    $('setSound').onchange = function (e) { st().sound = e.target.checked; save(); MM.Audio.play('tap'); };
    $('setVolume').oninput = function (e) { st().volume = parseFloat(e.target.value); save(); };
    $('setVolume').onchange = function () { MM.Audio.play('bloop'); };
    $('setRead').onchange = function (e) { st().readAloud = e.target.checked; save(); };
    $('setMotion').onchange = function (e) { st().reducedMotion = e.target.checked; save(); renderSettings(); if (MM.Scene && MM.Scene.refresh) MM.Scene.refresh(); };
    $('setSkip').onchange = function (e) { st().skipMix = e.target.checked; save(); };
    $('setShake').oninput = function (e) { st().shake = parseInt(e.target.value, 10); $('shakeVal').textContent = st().shake + '%'; save(); };
    $('setShake').onchange = function () { MM.UI.shake(0.6); };
    $('setCalm').onchange = function (e) { st().calmFlash = e.target.checked; save(); MM.UI.flash(true); };
    $('setFancy').onchange = function (e) { st().fancy = e.target.checked; save(); if (MM.Scene && MM.Scene.refresh) MM.Scene.refresh(); };
    $('backupBtn').onclick = backupModal;
    $('restoreBtn').onclick = restoreModal;
    $('replayTut').onclick = function () { MM.UI.show('lab'); tutorial(); };
    $('resetBtn').onclick = function () {
      MM.UI.confirmBox('Reset everything?', 'All monsters, Goo, trophies and items will be gone. This cannot be undone.', 'Yes, reset', function () {
        MM.UI.confirmBox('Are you really sure?', 'Last chance! Your whole Monster Book will be empty again.', 'Reset now', function () {
          MM.Storage.clear();
          MM.Storage.lock();
          MM.Render.clearCache();
          location.reload();
        });
      });
    };
  }

  /* ---------------- healthy play reminder ---------------- */
  function breakTimer() {
    if (document.hidden || MM.UI.currentScreen() === 'title') return;
    played += 10;
    if (played < BREAK_AFTER || MM.UI.anyModal()) return;
    played = 0;
    var yawny = { look: Object.assign({}, MM.MONSTERS.water.look, { eyes: 'sleepy', mouth: 'o', aura: 'none' }) };
    var c = MM.Render.canvas(yawny, 140);
    c.className = 'big-mon'; c.style.width = c.style.height = '140px';
    var node = el('div');
    node.appendChild(c);
    node.insertAdjacentHTML('beforeend', '<h2>*Yaaawn*</h2><p style="font-size:1.2rem">Great mixing! Time to stretch or grab some water? 💧</p><div class="row"><button class="btn ghost" data-keep>Keep playing</button><button class="btn" data-break data-autofocus>Take a break</button></div>');
    MM.Audio.play('yawn');
    var m = MM.UI.modal({ node: node, label: 'Break time' });
    node.querySelector('[data-keep]').onclick = m.close;
    node.querySelector('[data-break]').onclick = function () { m.close(); MM.Audio.stopMusic(); MM.UI.show('title'); MM.UI.toast('See you soon! Your monsters will keep making Goo.', '💤'); };
  }
  MM._debugBreak = function () { played = BREAK_AFTER; breakTimer(); };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
