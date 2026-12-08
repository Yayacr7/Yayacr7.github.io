/* =====================================================================
   MIX MONSTERS - minigame.js
   Three 60-second games. You pick one of your monsters first, and its
   element gives you a power.
     1. Goo Catch   - catch goo drops, dodge silly junk
     2. Monster Match - memory card flip with your monsters
     3. Mix Rush    - pick the two parents of a monster, fast
   ===================================================================== */
window.MM = window.MM || {};

MM.Games = (function () {
  var $ = MM.UI.$, el = MM.UI.el, esc = MM.UI.esc;
  var game = null;

  /* Element -> power, for each game. */
  var POWERS = {
    catch: {
      speed: { els: ['fire', 'electric'], text: 'Speedy feet: you move faster.' },
      wide: { els: ['water', 'plant'], text: 'Big catch: your catching zone is wider.' },
      shield: { els: ['earth', 'ice'], text: 'Rock shield: the first 3 bits of junk bounce off.' },
      slow: { els: ['air', 'space'], text: 'Floaty: everything falls slower.' },
      gold: { els: ['candy', 'light'], text: 'Sweet luck: more golden drops.' },
      time: { els: ['music', 'time'], text: 'Extra time: +10 seconds.' }
    },
    match: {
      peek: { els: ['light', 'space', 'air', 'ice'], text: 'Bright eyes: a longer peek at the cards.' },
      time: { els: ['time', 'music', 'earth', 'water'], text: 'Extra time: +10 seconds.' },
      lucky: { els: ['fire', 'electric', 'plant', 'candy'], text: 'Lucky start: one free pair on every board.' }
    },
    rush: {
      time: { els: ['time', 'music', 'earth', 'water'], text: 'Extra time: +10 seconds.' },
      fifty: { els: ['light', 'space', 'air', 'ice'], text: 'Clear view: fewer wrong choices.' },
      double: { els: ['fire', 'electric', 'plant', 'candy'], text: 'Hot streak: streak bonus counts double.' }
    }
  };
  function powerFor(gameId, element) {
    var P = POWERS[gameId];
    for (var k in P) if (P[k].els.indexOf(element) >= 0) return { id: k, text: P[k].text };
    return { id: null, text: '' };
  }

  var INFO = {
    catch: { icon: '🪣', name: 'Goo Catch', desc: 'Move left and right to catch goo drops. Dodge the silly junk!', how: 'Drag, or use ← → keys.' },
    match: { icon: '🃏', name: 'Monster Match', desc: 'Flip cards and find matching monster pairs.', how: 'Tap two cards.' },
    rush: { icon: '⏱️', name: 'Mix Rush', desc: 'A monster appears. Pick its two parents before time runs out!', how: 'Tap two parents.' }
  };

  function mixedFound() { return MM.MONSTER_LIST.filter(function (m) { return MM.state.discovered[m.id] && MM.PARENTS[m.id]; }); }
  function canPlay(id) {
    var n = MM.countDiscovered(MM.state);
    if (id === 'match' && n < 3) return 'Discover 3 monsters to play.';
    if (id === 'rush' && mixedFound().length < 1) return 'Mix your first new monster to play.';
    return '';
  }

  function renderCards() {
    var box = $('gameCards'); box.innerHTML = '';
    Object.keys(INFO).forEach(function (id) {
      var I = INFO[id], why = canPlay(id);
      var c = el('div', 'gcard');
      c.innerHTML = '<span class="gicon" aria-hidden="true">' + I.icon + '</span><h3>' + I.name + '</h3><p>' + I.desc + '</p>' +
        '<p class="hs">High score: ' + MM.state.high[id] + '</p>' + (why ? '<p class="tiny">🔒 ' + why + '</p>' : '');
      var b = el('button', 'btn', 'Play');
      b.disabled = !!why;
      b.onclick = function () { pickMonster(id); };
      c.appendChild(b);
      box.appendChild(c);
    });
  }

  function pickMonster(id) {
    var node = el('div');
    node.innerHTML = '<h2>' + INFO[id].name + '</h2><p>Pick a monster to play with. Its element gives you a power!</p>';
    var g = el('div', 'pick-grid');
    MM.MONSTER_LIST.forEach(function (m) {
      if (!MM.state.discovered[m.id]) return;
      var t = el('button', 'tile');
      t.appendChild(MM.Render.img(m.id, 64)); t.appendChild(el('span', 'nm', esc(m.name)));
      t.title = powerFor(id, m.element).text;
      t.onclick = function () {
        var p = powerFor(id, m.element);
        node.innerHTML = '<h2>' + INFO[id].name + '</h2>';
        node.appendChild(MM.Render.img(m.id, 120, { className: 'big-mon' }));
        node.innerHTML += '<p><b>' + esc(m.name) + '</b> ' + MM.ELEMENTS[m.element].icon + '</p><p class="power-note">⚡ Power: ' + p.text + '</p><p class="tiny">' + INFO[id].how + ' You have 60 seconds.</p>';
        var row = el('div', 'row'), go = el('button', 'btn', 'GO!'); go.setAttribute('data-autofocus', '');
        go.onclick = function () { md.close(); start(id, m.id, p.id); };
        row.appendChild(go); node.appendChild(row);
        setTimeout(function () { go.focus(); }, 20);
      };
      g.appendChild(t);
    });
    node.appendChild(g);
    var md = MM.UI.modal({ node: node, label: 'Pick a monster' });
  }

  /* ---------------- shared game frame ---------------- */
  function start(id, monId, power) {
    $('gameStage').hidden = false;
    $('app').classList.add('in-game');
    var area = $('gameArea'); area.innerHTML = '';
    game = { id: id, mon: monId, power: power, score: 0, time: 60 + (power === 'time' ? 10 : 0), over: false, timers: [], cleanup: [] };
    setScore(0); setTime(game.time);
    MM.Audio.play('levelup');
    var tick = setInterval(function () {
      if (!game || game.over || document.hidden || MM.UI.anyModal()) return;
      game.time -= 0.1;
      if (game.time <= 0) { game.time = 0; setTime(0); end(); return; }
      setTime(game.time);
    }, 100);
    game.timers.push(tick);
    ({ catch: startCatch, match: startMatch, rush: startRush })[id](area);
  }
  function setScore(n) { $('gameScore').textContent = '★ ' + n; }
  function setTime(t) { $('gameTime').textContent = '⏱ ' + Math.ceil(t); }
  function addScore(n) { if (!game || game.over) return; game.score = Math.max(0, game.score + n); setScore(game.score); }
  function teardown() {
    if (!game) return;
    game.over = true;
    game.timers.forEach(clearInterval);
    game.cleanup.forEach(function (f) { f(); });
  }
  function closeStage() {
    $('gameStage').hidden = true;
    $('app').classList.remove('in-game');
    $('gameArea').innerHTML = '';
    game = null;
    renderCards();
  }
  function quit() { teardown(); closeStage(); }

  /* Pause menu. The game clock and Goo Catch already stop while any popup
     is open, so the pause popup freezes everything. Opens by itself when
     you switch tabs or apps, and with Esc or P. */
  var pauseOpen = false, pauseClosedAt = 0;
  function pause() {
    if (!game || game.over || pauseOpen || MM.UI.anyModal()) return;
    pauseOpen = true;
    MM.Audio.play('tap');
    var info = INFO[game.id];
    var m = MM.UI.modal({ label: 'Paused', html:
      '<div class="pot-mini pause-big" aria-hidden="true">⏸</div><h2>Paused</h2>' +
      '<p>' + info.icon + ' ' + info.name + ' · ★ ' + game.score + ' · ⏱ ' + Math.ceil(game.time) + 's left</p>' +
      '<div class="row"><button class="btn ghost" data-quit>Quit game</button><button class="btn" data-go data-autofocus>▶ Keep playing</button></div>',
      onClose: function () { pauseOpen = false; pauseClosedAt = Date.now(); } });
    m.box.querySelector('[data-go]').onclick = function () { m.close(); };
    m.box.querySelector('[data-quit]').onclick = function () { m.close(); quit(); };
  }

  function end() {
    var g = game;
    teardown();
    var s = MM.state, score = g.score;
    var best = score > s.high[g.id];
    if (best) s.high[g.id] = score;
    s.stats.played[g.id]++;
    var goo = Math.min(80, Math.floor(score / 10));
    MM.Progress.giveGoo(goo);
    MM.Progress.addXP(5);
    MM.Progress.event('play');
    MM.Progress.event('score', { game: g.id, score: score });
    MM.Storage.save(s);
    MM.Audio.play(best ? 'trophy' : 'coin');
    var node = el('div', 'game-over');
    node.innerHTML = '<div class="pot-mini" aria-hidden="true">' + (best ? '🏆' : '⏰') + '</div><h2>Time\'s up!</h2>' +
      (best ? '<div class="new-banner">NEW HIGH SCORE!</div>' : '') +
      '<p style="font-size:1.6rem"><b>' + score + '</b> points</p><p>High score: ' + s.high[g.id] + '</p><p>+' + goo + ' Goo · +5 XP</p>' +
      '<div class="row"><button class="btn ghost" data-back>Back</button><button class="btn" data-again data-autofocus>Play again</button></div>';
    if (best) { var c = { x: window.innerWidth / 2, y: window.innerHeight / 3 }; MM.UI.confetti(c.x, c.y, 80); }
    var md = MM.UI.modal({ node: node, noClose: true, label: 'Game over' });
    node.querySelector('[data-back]').onclick = function () { md.close(); closeStage(); MM.UI.flushLevelUps(); };
    node.querySelector('[data-again]').onclick = function () { md.close(); MM.UI.flushLevelUps(function () { start(g.id, g.mon, g.power); }); };
  }

  /* ---------------- 1. Goo Catch ---------------- */
  var JUNK = ['🧦', '🍌', '👟', '🥫', '🦴', '🧽'];
  function startCatch(area) {
    var cv = el('canvas'); area.appendChild(cv);
    var c2 = cv.getContext('2d'), W, H, d = Math.min(2, window.devicePixelRatio || 1);
    function resize() { var r = area.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; c2.setTransform(d, 0, 0, d, 0, 0); }
    resize();
    // The lit play panel (Glow Lab #2B1E66 -> #3A2A86), pre-rendered once per size instead of every frame.
    var panel = null;
    function makePanel() {
      panel = document.createElement('canvas'); panel.width = cv.width; panel.height = cv.height;
      var p = panel.getContext('2d'); p.setTransform(d, 0, 0, d, 0, 0);
      var g = p.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2B1E66'); g.addColorStop(1, '#3A2A86');
      p.fillStyle = g; p.fillRect(0, 0, W, H);
      var r = p.createRadialGradient(W / 2, H * 0.08, 0, W / 2, H * 0.08, Math.max(W, H) * 0.6);
      r.addColorStop(0, 'rgba(169,139,255,.22)'); r.addColorStop(1, 'rgba(169,139,255,0)');
      p.fillStyle = r; p.fillRect(0, 0, W, H);
      p.fillStyle = '#2FAE5E'; p.fillRect(0, H - 14, W, 14);
      p.fillStyle = '#8BEA4E'; p.fillRect(0, H - 14, W, 3);
    }
    var img = new Image(); img.src = MM.Render.url(game.mon, 96);
    var P = game.power, size = Math.max(64, Math.min(110, H * 0.16));
    var player = { x: W / 2, target: W / 2, squash: 0 };
    var drops = [], spawnT = 0, combo = 0, shields = P === 'shield' ? 3 : 0, keys = {}, lastTs = 0, elapsed = 0;
    var speed = P === 'speed' ? 900 : 560, catchW = size * (P === 'wide' ? 0.9 : 0.6), fall = P === 'slow' ? 0.75 : 1;
    var floaters = [];
    function spawn() {
      var r = Math.random(), goldChance = P === 'gold' ? 0.14 : 0.06;
      var kind = r < goldChance ? 'gold' : r < goldChance + 0.26 + Math.min(0.12, elapsed / 500) ? 'junk' : 'goo';
      drops.push({ x: 20 + Math.random() * (W - 40), y: -20, vy: (120 + Math.random() * 80 + elapsed * 2.2) * fall, kind: kind, j: JUNK[Math.floor(Math.random() * JUNK.length)], rot: Math.random() * 6 });
    }
    function onPointer(e) { var r = area.getBoundingClientRect(); player.target = e.clientX - r.left; }
    function kd(e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'a' || e.key === 'd') { keys[e.key] = true; e.preventDefault(); } }
    function ku(e) { keys[e.key] = false; }
    area.addEventListener('pointerdown', onPointer); area.addEventListener('pointermove', function (e) { if (e.buttons || e.pointerType === 'touch') onPointer(e); });
    area.addEventListener('mousemove', onPointer);
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku); window.addEventListener('resize', resize);
    game.cleanup.push(function () { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); window.removeEventListener('resize', resize); });
    function frame(ts) {
      if (!game || game.over || game.id !== 'catch') return;
      var dt = Math.min(0.05, (ts - (lastTs || ts)) / 1000); lastTs = ts;
      if (document.hidden || MM.UI.anyModal()) { requestAnimationFrame(frame); return; }
      elapsed += dt;
      if (keys.ArrowLeft || keys.a) player.target = player.x - speed * 0.2;
      if (keys.ArrowRight || keys.d) player.target = player.x + speed * 0.2;
      var dx = player.target - player.x, mv = Math.max(-speed * dt, Math.min(speed * dt, dx));
      player.x = Math.max(size / 2, Math.min(W - size / 2, player.x + mv));
      spawnT -= dt;
      if (spawnT <= 0) { spawn(); spawnT = Math.max(0.28, 0.65 - elapsed / 150); }
      var py = H - size * 0.55;
      drops.forEach(function (o) {
        o.y += o.vy * dt; o.rot += dt * 3;
        if (!o.hit && o.y > py - size * 0.4 && o.y < py + 10 && Math.abs(o.x - player.x) < catchW) {
          o.hit = true; player.squash = 1;
          if (o.kind === 'junk') {
            if (shields > 0) { shields--; floaters.push({ x: o.x, y: o.y, t: 1, txt: '🛡️ Bonk!' }); MM.Audio.play('boing'); }
            else { combo = 0; addScore(-15); floaters.push({ x: o.x, y: o.y, t: 1, txt: 'Yuck! -15' }); MM.Audio.play('wrong'); }
          } else {
            combo++;
            var mult = 1 + Math.floor(combo / 5);
            var pts = (o.kind === 'gold' ? 50 : 10) * mult;
            addScore(pts); floaters.push({ x: o.x, y: o.y, t: 1, txt: '+' + pts + (mult > 1 ? ' x' + mult : '') });
            MM.Audio.play(o.kind === 'gold' ? 'coin' : 'bloop');
          }
        }
        if (o.y > H + 30) { o.gone = true; if (o.kind !== 'junk' && !o.hit) combo = 0; }
      });
      drops = drops.filter(function (o) { return !o.gone && !o.hit; });
      // draw
      if (!panel || panel.width !== cv.width || panel.height !== cv.height) makePanel();
      c2.drawImage(panel, 0, 0, W, H);
      drops.forEach(function (o) {
        if (o.kind === 'junk') { c2.save(); c2.translate(o.x, o.y); c2.rotate(o.rot); c2.font = '34px sans-serif'; c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.fillText(o.j, 0, 0); c2.restore(); }
        else {
          c2.fillStyle = o.kind === 'gold' ? '#ffd23f' : '#5fd34a'; c2.strokeStyle = '#1A0F3D'; c2.lineWidth = 3;
          c2.beginPath(); c2.moveTo(o.x, o.y - 18); c2.bezierCurveTo(o.x + 14, o.y - 2, o.x + 13, o.y + 12, o.x, o.y + 12); c2.bezierCurveTo(o.x - 13, o.y + 12, o.x - 14, o.y - 2, o.x, o.y - 18); c2.fill(); c2.stroke();
          c2.fillStyle = 'rgba(255,255,255,0.7)'; c2.beginPath(); c2.arc(o.x - 4, o.y + 2, 3, 0, 7); c2.fill();
        }
      });
      player.squash *= 0.85;
      c2.save(); c2.translate(player.x, py + size * 0.45);
      c2.scale(1 + player.squash * 0.2, 1 - player.squash * 0.2);
      if (img.complete) c2.drawImage(img, -size / 2, -size, size, size);
      c2.restore();
      if (shields) { c2.font = '18px sans-serif'; c2.fillText('🛡️'.repeat(shields), 10, 26); }
      if (combo >= 5) { c2.fillStyle = '#D4FF7A'; c2.font = 'bold 20px Fredoka, sans-serif'; c2.textAlign = 'right'; c2.fillText('Combo ' + combo + '!', W - 10, 28); c2.textAlign = 'start'; }
      floaters.forEach(function (f) { f.t -= dt; f.y -= 40 * dt; c2.globalAlpha = Math.max(0, f.t); c2.fillStyle = '#FFFFFF'; c2.font = 'bold 18px Fredoka, sans-serif'; c2.textAlign = 'center'; c2.fillText(f.txt, f.x, f.y); c2.globalAlpha = 1; c2.textAlign = 'start'; });
      floaters = floaters.filter(function (f) { return f.t > 0; });
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---------------- 2. Monster Match ---------------- */
  function startMatch(area) {
    var owned = MM.MONSTER_LIST.filter(function (m) { return MM.state.discovered[m.id]; }).map(function (m) { return m.id; });
    var grid = el('div', 'match-grid'); area.appendChild(grid);
    var first = null, lock = false, combo = 0;
    function deal() {
      var pairs = Math.min(8, owned.length);
      var pick = shuffle(owned.slice()).slice(0, pairs);
      var cards = shuffle(pick.concat(pick));
      var cols = pairs >= 8 ? 4 : pairs >= 6 ? 4 : 3, rows = Math.ceil(cards.length / cols);
      var r = area.getBoundingClientRect();
      var sz = Math.floor(Math.min((r.width - 20 - (cols - 1) * 8) / cols, (r.height - 20 - (rows - 1) * 8) / rows, 130));
      grid.style.gridTemplateColumns = 'repeat(' + cols + ',' + sz + 'px)';
      grid.style.gridAutoRows = sz + 'px';
      grid.innerHTML = '';
      first = null; lock = true;
      cards.forEach(function (id, i) {
        var b = el('button', 'mcard flip');
        b.dataset.id = id;
        b.setAttribute('aria-label', 'Card ' + (i + 1));
        var front = el('span', 'face front'); front.appendChild(MM.Render.img(id, Math.min(110, sz)));
        b.appendChild(front); b.appendChild(el('span', 'face back', '?'));
        b.onclick = function () { flip(b); };
        grid.appendChild(b);
      });
      var peek = game.power === 'peek' ? 2600 : 1000;
      var t = setTimeout(function () {
        if (!game || game.over) return;
        grid.querySelectorAll('.mcard').forEach(function (c) { c.classList.remove('flip'); });
        lock = false;
        if (game.power === 'lucky') {
          var c1 = grid.querySelector('.mcard'), id1 = c1.dataset.id;
          var c2 = Array.prototype.filter.call(grid.querySelectorAll('.mcard'), function (c) { return c !== c1 && c.dataset.id === id1; })[0];
          [c1, c2].forEach(function (c) { c.classList.add('flip', 'done'); c.disabled = true; });
          addScore(50);
        }
      }, peek);
      game.timers.push(t);
    }
    function flip(b) {
      if (lock || b.classList.contains('flip') || !game || game.over) return;
      b.classList.add('flip'); MM.Audio.play('tap');
      if (!first) { first = b; return; }
      var a = first; first = null;
      if (a.dataset.id === b.dataset.id) {
        combo++;
        addScore(100 + (combo - 1) * 20);
        MM.Audio.play('sparkle');
        [a, b].forEach(function (c) { c.classList.add('done'); c.disabled = true; var p = MM.UI.centerOf(c); MM.UI.sparkles(p.x, p.y, 8); });
        if (!grid.querySelector('.mcard:not(.done)')) {
          var bonus = Math.round(game.time * 5);
          addScore(bonus);
          MM.state.stats.matchClears++;
          MM.UI.toast('Board cleared! +' + bonus + ' time bonus', '🧠');
          MM.Audio.play('discover');
          var t = setTimeout(function () { if (game && !game.over) deal(); }, 700);
          game.timers.push(t);
        }
      } else {
        combo = 0; lock = true; MM.Audio.play('wrong');
        var t2 = setTimeout(function () { a.classList.remove('flip'); b.classList.remove('flip'); lock = false; }, 750);
        game.timers.push(t2);
      }
    }
    deal();
  }

  /* ---------------- 3. Mix Rush ---------------- */
  function startRush(area) {
    var pool = mixedFound().map(function (m) { return m.id; });
    var owned = MM.MONSTER_LIST.filter(function (m) { return MM.state.discovered[m.id]; }).map(function (m) { return m.id; });
    var wrap = el('div', 'rush'); area.appendChild(wrap);
    var streak = 0, picks = [], target = null, answer = null, lock = false, lastTarget = null;
    function next() {
      if (!game || game.over) return;
      do { target = pool[Math.floor(Math.random() * pool.length)]; } while (pool.length > 1 && target === lastTarget);
      lastTarget = target;
      answer = MM.PARENTS[target];
      picks = []; lock = false;
      var nOpts = game.power === 'fifty' ? 4 : 6;
      var opts = answer[0] === answer[1] ? [answer[0]] : [answer[0], answer[1]];
      var others = shuffle(owned.filter(function (x) { return opts.indexOf(x) < 0 && x !== target; }));
      opts = shuffle(opts.concat(others.slice(0, nOpts - opts.length)));
      draw(opts);
    }
    function draw(opts) {
      wrap.innerHTML = '';
      var t = el('div', 'target'); t.appendChild(MM.Render.img(target, 120));
      wrap.appendChild(t);
      wrap.appendChild(el('p', '', '<b>' + esc(MM.MONSTERS[target].name) + '</b> = <span>' + (picks[0] ? esc(MM.MONSTERS[picks[0]].name) : '?') + '</span> + <span>' + (picks[1] ? esc(MM.MONSTERS[picks[1]].name) : '?') + '</span>'));
      wrap.appendChild(el('p', 'tiny', 'Pick the two parents. Tip: a monster can be mixed with itself! Streak: ' + streak));
      var g = el('div', 'opts');
      opts.forEach(function (id) {
        var cnt = picks.filter(function (p) { return p === id; }).length;
        var b = el('button', 'opt' + (cnt ? ' sel' : ''));
        b.dataset.id = id;
        b.appendChild(MM.Render.img(id, 64));
        b.appendChild(el('span', '', esc(MM.MONSTERS[id].name) + (cnt === 2 ? ' ×2' : '')));
        b.onclick = function () {
          if (lock) return;
          picks.push(id); MM.Audio.play('pick');
          if (picks.length < 2) { draw(opts); return; }
          check(opts);
        };
        g.appendChild(b);
      });
      wrap.appendChild(g);
    }
    function check(opts) {
      lock = true;
      var ok = MM.recipeKey(picks[0], picks[1]) === MM.recipeKey(answer[0], answer[1]);
      draw(opts);
      wrap.querySelectorAll('.opt').forEach(function (b) {
        if (answer.indexOf(b.dataset.id) >= 0) b.classList.add('good');
        else if (picks.indexOf(b.dataset.id) >= 0) b.classList.add('bad');
      });
      if (ok) {
        streak++;
        MM.state.stats.rushBestStreak = Math.max(MM.state.stats.rushBestStreak, streak);
        addScore(100 + streak * 10 * (game.power === 'double' ? 2 : 1));
        MM.Audio.play('sparkle');
      } else {
        streak = 0; MM.Audio.play('wrong');
        wrap.querySelector('p').innerHTML = 'It was <b>' + esc(MM.MONSTERS[answer[0]].name) + ' + ' + esc(MM.MONSTERS[answer[1]].name) + '</b>';
      }
      var t = setTimeout(next, ok ? 450 : 1300);
      game.timers.push(t);
    }
    next();
  }

  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function init() {
    $('gameQuit').onclick = quit;
    $('gamePause').onclick = pause;
    document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); });
    document.addEventListener('keydown', function (e) {
      if (!game || game.over || MM.UI.anyModal() || Date.now() - pauseClosedAt < 100) return;
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') { e.preventDefault(); pause(); }
    });
    MM.UI.register('games', { show: renderCards, hide: function () { if (game) quit(); } });
  }

  return { init: init, start: start, quit: quit, pause: pause, powerFor: powerFor, _game: function () { return game; }, _end: function () { if (game) { game.time = 0; end(); } } };
})();
