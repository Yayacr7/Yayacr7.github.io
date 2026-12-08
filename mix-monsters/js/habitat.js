/* =====================================================================
   MIX MONSTERS - habitat.js
   A cozy home for your monsters. They wander, bounce, nap and react when
   tapped. Each one slowly makes Goo into a tank with a cap, so there is
   no reason to grind or leave the game open.
   ===================================================================== */
window.MM = window.MM || {};

MM.Habitat = (function () {
  var $ = MM.UI.$, el = MM.UI.el, esc = MM.UI.esc;
  var canvas, ctx, W = 0, H = 0, bg = null, mons = [], running = false, last = 0;
  var RATE = { common: 1, rare: 2, epic: 3, legendary: 4, secret: 5 }; // Goo per 10 minutes
  var TANK_CAP = 120;

  /* ---------- Goo production (works while the game is closed) ---------- */
  function rate() {
    return MM.state.habitat.placed.reduce(function (sum, id) { return sum + (RATE[MM.MONSTERS[id].rarity] || 1); }, 0);
  }
  function tick() {
    var h = MM.state.habitat, now = Date.now();
    var mins = Math.max(0, (now - (h.lastTick || now)) / 60000);
    h.tank = Math.min(TANK_CAP, (h.tank || 0) + mins * rate() / 10);
    h.lastTick = now;
  }
  function tankFull() { tick(); return MM.state.habitat.tank >= TANK_CAP; }
  function collect() {
    tick();
    var h = MM.state.habitat, n = Math.floor(h.tank);
    if (n < 1) { MM.UI.toast('The tank is empty. Your monsters are still making Goo!', '🫙'); return; }
    h.tank -= n;
    MM.Progress.giveGoo(n);
    MM.state.stats.gooCollected += n;
    MM.Progress.event('collect', { amount: n });
    MM.Audio.play('coin'); MM.UI.bumpGoo();
    var c = MM.UI.centerOf($('collectBtn')); MM.UI.confetti(c.x, c.y, 20, ['#5fd34a', '#b8f59c', '#ffffff']);
    MM.UI.toast('+' + n + ' Goo collected!', '🫙');
    MM.Storage.save(MM.state);
    updateInfo();
  }
  function updateInfo() {
    tick();
    var h = MM.state.habitat;
    $('tankTxt').textContent = Math.floor(h.tank) + ' / ' + TANK_CAP;
    var r = rate();
    $('habInfo').textContent = h.placed.length + ' / ' + MM.HABITAT_SLOTS + ' monsters. ' +
      (r ? 'They make about ' + r + ' Goo every 10 minutes. The tank stops at ' + TANK_CAP + ', so no need to wait around!' : 'Add monsters and they will slowly make Goo.');
    MM.UI.updateBadges();
  }

  /* ---------- placing ---------- */
  function place(id) {
    var h = MM.state.habitat;
    if (h.placed.indexOf(id) >= 0 || h.placed.length >= MM.HABITAT_SLOTS) return false;
    tick();
    h.placed.push(id);
    MM.Progress.event('place');
    MM.Storage.save(MM.state);
    if (running) spawn(id, true);
    MM.UI.toast(MM.MONSTERS[id].name + ' moved into your habitat!', '🏡');
    return true;
  }
  function remove(id) {
    var h = MM.state.habitat; tick();
    h.placed = h.placed.filter(function (x) { return x !== id; });
    mons = mons.filter(function (m) { return m.id !== id; });
    MM.Storage.save(MM.state);
  }

  function openPicker() {
    var s = MM.state, node = el('div');
    var draw = function () {
      node.innerHTML = '<h2>Who lives here?</h2><p class="tiny">Tap to add or remove. Up to ' + MM.HABITAT_SLOTS + ' monsters. (' + s.habitat.placed.length + '/' + MM.HABITAT_SLOTS + ')</p>';
      var g = el('div', 'pick-grid');
      MM.MONSTER_LIST.forEach(function (m) {
        if (!s.discovered[m.id]) return;
        var on = s.habitat.placed.indexOf(m.id) >= 0;
        var t = el('button', 'tile' + (on ? ' on' : ''));
        t.setAttribute('aria-pressed', on);
        t.appendChild(MM.Render.img(m.id, 64)); t.appendChild(el('span', 'nm', esc(m.name)));
        t.onclick = function () {
          if (on) remove(m.id);
          else if (s.habitat.placed.length >= MM.HABITAT_SLOTS) { MM.UI.toast('Habitat is full! Remove someone first.', '🏡', true); return; }
          else place(m.id);
          MM.Audio.play('pick'); draw();
        };
        g.appendChild(t);
      });
      node.appendChild(g);
      var row = el('div', 'row'); var ok = el('button', 'btn', 'Done'); ok.onclick = md.close; row.appendChild(ok); node.appendChild(row);
    };
    var md = MM.UI.modal({ node: node, label: 'Choose habitat monsters', onClose: function () { updateInfo(); MM.Progress.event('place'); } });
    draw();
  }

  function openDecor() {
    var s = MM.state, node = el('div');
    var owned = MM.SHOP_ITEMS.filter(function (i) { return i.kind === 'decor' && s.owned[i.id]; });
    var draw = function () {
      node.innerHTML = '<h2>Decorations</h2>';
      if (!owned.length) node.innerHTML += '<p>You have no decorations yet. Find them in the Shop!</p>';
      var g = el('div', 'chips'); g.style.flexWrap = 'wrap'; g.style.justifyContent = 'center';
      owned.forEach(function (i) {
        var on = s.habitat.decor.indexOf(i.id) >= 0;
        var b = el('button', 'chip' + (on ? ' on' : ''), i.icon + ' ' + i.name);
        b.setAttribute('aria-pressed', on);
        b.onclick = function () {
          if (on) s.habitat.decor = s.habitat.decor.filter(function (d) { return d !== i.id; }); else s.habitat.decor.push(i.id);
          MM.Storage.saveSoon(s); bg = null; draw();
        };
        g.appendChild(b);
      });
      node.appendChild(g);
      var row = el('div', 'row'); var ok = el('button', 'btn', 'Done'); ok.onclick = md.close; row.appendChild(ok); node.appendChild(row);
    };
    var md = MM.UI.modal({ node: node, label: 'Decorations' });
    draw();
  }

  function renderThemes() {
    var box = $('themeChips'); box.innerHTML = '';
    Object.keys(MM.THEMES).forEach(function (t) {
      var T = MM.THEMES[t], locked = MM.state.level < T.level, on = MM.state.habitat.theme === t;
      var b = el('button', 'chip' + (on ? ' on' : '') + (locked ? ' locked' : ''), (locked ? '🔒 ' : '') + T.name + (locked ? ' <small>Lv ' + T.level + '</small>' : ''));
      b.setAttribute('aria-pressed', on);
      b.onclick = function () {
        if (locked) { MM.UI.toast(T.name + ' unlocks at Lab Level ' + T.level + '.', '🔒'); return; }
        if (MM.state.habitat.theme !== t) { MM.state.habitat.theme = t; MM.state.stats.themeChanges++; MM.Progress.checkAchievements(); MM.Storage.saveSoon(MM.state); }
        bg = null; renderThemes(); MM.Audio.play('sparkle');
      };
      box.appendChild(b);
    });
  }

  /* ---------- drawing ---------- */
  var DECOR = { decor_palm: '🌴', decor_mushroom: '🍄', decor_crystal: '💎', decor_balloon: '🎈', decor_rainbow: '🌈', decor_castle: '🏰', decor_lamp: '🏮', decor_flowers: '🌷' };
  function drawBackground() {
    bg = document.createElement('canvas');
    var d = Math.min(2, window.devicePixelRatio || 1);
    bg.width = W * d; bg.height = H * d;
    var b = bg.getContext('2d'); b.scale(d, d);
    var t = MM.state.habitat.theme, gy = H * 0.55, i;
    var sky = b.createLinearGradient(0, 0, 0, gy);
    var P = {
      meadow: ['#8fd3ff', '#d9f2ff', '#7fd65a', '#5fbf4a'],
      volcano: ['#ff9a5a', '#ffd08a', '#6b3b2a', '#4a2a1e'],
      ocean: ['#1f6fb8', '#3fa5e8', '#f0d9a0', '#e0c080'],
      candy: ['#ffb3e6', '#ffe6f5', '#c8f0ff', '#a8e0f8'],
      space: ['#0e0a2e', '#3a2a7a', '#9a9ab0', '#7a7a90'],
      crystal: ['#2a1a4a', '#4a2f7a', '#3a2a5a', '#2a1f40']
    }[t] || ['#8fd3ff', '#d9f2ff', '#7fd65a', '#5fbf4a'];
    sky.addColorStop(0, P[0]); sky.addColorStop(1, P[1]);
    b.fillStyle = sky; b.fillRect(0, 0, W, H);
    // scenery
    if (t === 'meadow') {
      b.fillStyle = '#ffe14a'; b.beginPath(); b.arc(W * 0.85, H * 0.15, H * 0.08, 0, 7); b.fill();
      b.fillStyle = '#9be37a'; b.beginPath(); b.ellipse(W * 0.2, gy + 10, W * 0.35, H * 0.18, 0, Math.PI, 0); b.fill(); b.beginPath(); b.ellipse(W * 0.75, gy + 10, W * 0.4, H * 0.2, 0, Math.PI, 0); b.fill();
    } else if (t === 'volcano') {
      b.fillStyle = '#5a2f22'; b.beginPath(); b.moveTo(W * 0.45, gy); b.lineTo(W * 0.62, H * 0.12); b.lineTo(W * 0.7, H * 0.12); b.lineTo(W * 0.9, gy); b.fill();
      b.fillStyle = '#ff5a1a'; b.beginPath(); b.moveTo(W * 0.62, H * 0.12); b.lineTo(W * 0.7, H * 0.12); b.lineTo(W * 0.68, H * 0.3); b.lineTo(W * 0.64, H * 0.24); b.fill();
    } else if (t === 'ocean') {
      for (i = 0; i < 6; i++) { b.strokeStyle = 'rgba(255,255,255,0.25)'; b.lineWidth = 2; b.beginPath(); b.arc((i * 137) % W, (i * 53) % gy, 4 + i % 3 * 3, 0, 7); b.stroke(); }
      b.strokeStyle = '#2f9e5a'; b.lineWidth = 6; b.lineCap = 'round';
      [0.08, 0.3, 0.93].forEach(function (x) { b.beginPath(); b.moveTo(W * x, H); b.quadraticCurveTo(W * x - 20, H * 0.75, W * x + 10, H * 0.55); b.stroke(); });
    } else if (t === 'candy') {
      [0.12, 0.88].forEach(function (x) {
        b.strokeStyle = '#fff'; b.lineWidth = 10; b.beginPath(); b.moveTo(W * x, gy + 20); b.lineTo(W * x, H * 0.2); b.stroke();
        b.fillStyle = x < 0.5 ? '#ff6fb8' : '#7fd8ff'; b.beginPath(); b.arc(W * x, H * 0.2, H * 0.08, 0, 7); b.fill();
        b.strokeStyle = '#fff'; b.lineWidth = 3; b.beginPath(); b.arc(W * x, H * 0.2, H * 0.045, 0, 5); b.stroke();
      });
      b.fillStyle = '#fff'; [[0.35, 0.15], [0.6, 0.1]].forEach(function (c) { b.beginPath(); b.arc(W * c[0], H * c[1], 18, 0, 7); b.arc(W * c[0] + 22, H * c[1] - 6, 22, 0, 7); b.arc(W * c[0] + 44, H * c[1], 16, 0, 7); b.fill(); });
    } else if (t === 'space') {
      for (i = 0; i < 60; i++) { b.fillStyle = 'rgba(255,255,255,' + (0.4 + (i % 5) / 8) + ')'; b.fillRect((i * 97) % W, (i * 41) % gy, 2, 2); }
      b.fillStyle = '#b46cff'; b.beginPath(); b.arc(W * 0.8, H * 0.2, H * 0.1, 0, 7); b.fill();
      b.strokeStyle = '#ffd86b'; b.lineWidth = 4; b.beginPath(); b.ellipse(W * 0.8, H * 0.2, H * 0.17, H * 0.04, -0.3, 0, 7); b.stroke();
    } else if (t === 'crystal') {
      [[0.1, '#7fe0ff'], [0.25, '#ff8ad8'], [0.8, '#b46cff'], [0.92, '#5fd3a8']].forEach(function (c) {
        b.fillStyle = c[1]; b.globalAlpha = 0.85; b.beginPath(); b.moveTo(W * c[0] - 18, gy + 8); b.lineTo(W * c[0], gy - H * 0.3); b.lineTo(W * c[0] + 18, gy + 8); b.fill(); b.globalAlpha = 1;
      });
    }
    var ground = b.createLinearGradient(0, gy, 0, H); ground.addColorStop(0, P[2]); ground.addColorStop(1, P[3]);
    b.fillStyle = ground; b.fillRect(0, gy, W, H - gy);
    if (t === 'space') { b.fillStyle = 'rgba(0,0,0,0.15)'; [[0.2, 0.75], [0.6, 0.85], [0.85, 0.68]].forEach(function (c) { b.beginPath(); b.ellipse(W * c[0], H * c[1], 30, 8, 0, 0, 7); b.fill(); }); }
    if (t === 'meadow') { for (i = 0; i < 14; i++) { b.fillStyle = ['#ff8ad8', '#ffe14a', '#ffffff'][i % 3]; b.beginPath(); b.arc((i * 89) % W, gy + 8 + (i * 37) % (H - gy - 10), 3, 0, 7); b.fill(); } }
    // decorations
    var dec = MM.state.habitat.decor;
    dec.forEach(function (id, k) {
      var x = W * (0.06 + ((k * 0.37) % 0.9)), y = gy + 6;
      b.font = Math.round(H * 0.16) + 'px sans-serif'; b.textAlign = 'center'; b.textBaseline = 'bottom';
      b.fillText(DECOR[id] || '⭐', x, y + H * 0.06);
    });
  }

  function spawn(id, fromTop) {
    var m = MM.MONSTERS[id];
    var im = new Image(); im.src = MM.Render.url(id, 96);
    mons.push({
      id: id, img: im, x: 40 + Math.random() * Math.max(10, W - 80), y: H * (0.62 + Math.random() * 0.3),
      vx: (Math.random() < 0.5 ? -1 : 1) * (15 + Math.random() * 20), mode: 'walk', t: Math.random() * 4,
      hop: 0, hopV: 0, drop: fromTop ? -H * 0.6 : 0, rarity: m.rarity, phase: Math.random() * 6
    });
  }
  function resize() {
    if (!canvas) return;
    var r = canvas.getBoundingClientRect();
    W = Math.max(200, r.width); H = Math.max(160, r.height);
    var d = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * d; canvas.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    bg = null;
    mons.forEach(function (m) { m.x = Math.min(m.x, W - 30); m.y = Math.max(H * 0.6, Math.min(H * 0.93, m.y)); });
  }
  function frame(ts) {
    if (!running) return;
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
    if (!bg) drawBackground();
    ctx.drawImage(bg, 0, 0, W, H);
    var size = Math.max(54, Math.min(110, H * 0.24));
    var calm = MM.state.settings.reducedMotion;
    mons.sort(function (a, b) { return a.y - b.y; });
    mons.forEach(function (m) {
      m.t -= dt;
      if (m.t <= 0) {
        var r = Math.random();
        m.mode = r < 0.55 ? 'walk' : r < 0.8 ? 'idle' : 'sleep';
        m.t = m.mode === 'sleep' ? 5 + Math.random() * 5 : 2 + Math.random() * 4;
        if (m.mode === 'walk' && Math.random() < 0.5) m.vx = -m.vx;
      }
      if (m.drop < 0) { m.drop = Math.min(0, m.drop + dt * H * 1.6); }
      if (m.mode === 'walk' && !calm) {
        m.x += m.vx * dt;
        if (m.x < size / 2 || m.x > W - size / 2) { m.vx = -m.vx; m.x = Math.max(size / 2, Math.min(W - size / 2, m.x)); }
        if (m.hop === 0 && Math.random() < dt * 1.2) m.hopV = 120;
      }
      if (m.hopV || m.hop) { m.hop += m.hopV * dt; m.hopV -= 600 * dt; if (m.hop <= 0) { m.hop = 0; m.hopV = 0; } }
      var s = size * (0.75 + (m.y / H) * 0.35);
      var squash = m.mode === 'sleep' ? 1 : 1 + Math.sin(ts / 300 + m.phase) * (calm ? 0 : 0.04);
      // shadow
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(m.x, m.y, s * 0.32, s * 0.08, 0, 0, 7); ctx.fill();
      ctx.save();
      ctx.translate(m.x, m.y - m.hop + m.drop);
      if (m.vx < 0 && m.mode === 'walk') ctx.scale(-1, 1);
      ctx.scale(1 / squash, squash);
      if (m.img.complete) ctx.drawImage(m.img, -s / 2, -s * 0.95, s, s);
      ctx.restore();
      if (m.mode === 'sleep') {
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#2b1d3a'; ctx.lineWidth = 3; ctx.font = 'bold ' + Math.round(s * 0.22) + 'px Fredoka, sans-serif';
        var zz = 'z' + (Math.floor(ts / 600) % 2 ? 'Z' : 'z');
        ctx.strokeText(zz, m.x + s * 0.25, m.y - s * 0.85 - (ts / 40 % 10)); ctx.fillText(zz, m.x + s * 0.25, m.y - s * 0.85 - (ts / 40 % 10));
      }
    });
    requestAnimationFrame(frame);
  }
  function onTap(e) {
    var r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    var size = Math.max(54, Math.min(110, H * 0.24));
    var hit = null;
    mons.slice().reverse().some(function (m) {
      var s = size * (0.75 + (m.y / H) * 0.35);
      if (Math.abs(x - m.x) < s * 0.45 && y < m.y && y > m.y - s) { hit = m; return true; }
      return false;
    });
    if (!hit) return;
    hit.mode = 'idle'; hit.t = 1.5; hit.hopV = 260; hit.hop = 0.1;
    MM.Audio.play('boing');
    MM.UI.hearts(e.clientX, e.clientY - 20, 5);
    MM.state.stats.habitatTaps++;
    MM.Progress.event('tap');
  }

  function start() {
    canvas = $('habCanvas'); ctx = canvas.getContext('2d');
    resize();
    mons = [];
    MM.state.habitat.placed.forEach(function (id) { spawn(id, false); });
    running = true; last = 0;
    requestAnimationFrame(frame);
  }
  function stop() { running = false; }

  function init() {
    $('collectBtn').onclick = collect;
    $('habAddBtn').onclick = openPicker;
    $('habDecorBtn').onclick = openDecor;
    $('habCanvas').addEventListener('pointerdown', onTap);
    window.addEventListener('resize', function () { if (running) resize(); });
    MM.UI.register('habitat', {
      show: function () { renderThemes(); updateInfo(); setTimeout(start, 30); },
      hide: function () { stop(); MM.Storage.saveSoon(MM.state); }
    });
    setInterval(function () { if (MM.state) { tick(); if (running) updateInfo(); else MM.UI.updateBadges(); } }, 20000);
  }

  return { init: init, place: place, remove: remove, tick: tick, tankFull: tankFull, collect: collect, TANK_CAP: TANK_CAP };
})();
