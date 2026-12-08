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
        if (MM.Scene && MM.Scene.refresh) MM.Scene.refresh(); // the page background echoes the theme
      };
      box.appendChild(b);
    });
  }

  /* ---------- drawing (Glow Lab look: design/ART-DIRECTION.md, section 6) ---------- */
  var TAU = Math.PI * 2;
  // Each theme: sky top -> horizon, ground, its light, and its ambient particles (an MM.Scene.kit spec).
  var LOOK = {
    meadow:  { sky: ['#4FB8F5', '#FFE6A8'], ground: ['#4CB860', '#2F9A50'], light: '#FFE08A', lightPos: [0.84, 0.16], blend: 'source-over',
               part: { n: 16, kind: 'rise', spr: 'dot', colors: ['#FFF3B0'], r: [2, 4], a: [0.55, 0.95], v: [3, 8], wob: 10, tw: 0.3, per: [2, 4], area: [0, 0.1, 1, 1] } },
    volcano: { sky: ['#5A1F5A', '#FF9A5A'], ground: ['#3A1A2A', '#24101C'], light: '#FF8A2A', lightPos: [0.66, 0.15],
               part: { n: 20, kind: 'rise', spr: 'dot', colors: ['#FFB04A', '#FFD27A'], r: [2, 4.5], a: [0.55, 0.95], v: [8, 18], wob: 8, tw: 0.5, per: [1.5, 3], area: [0, 0.05, 1, 1.02] } },
    ocean:   { sky: ['#45D6FF', '#0B3E8A'], ground: ['#E8CF92', '#C9A86A'], light: '#BFF6FF', lightPos: [0.5, 0.02], blend: 'source-over',
               part: { n: 18, kind: 'rise', spr: 'ring', colors: ['#DFFBFF'], r: [3, 8], a: [0.45, 0.8], v: [10, 22], wob: 6, area: [0, 0, 1, 1.02] } },
    candy:   { sky: ['#FFB3E6', '#BFE8FF'], ground: ['#FFD1EC', '#FFB0DA'], light: '#FFF0FA', lightPos: [0.2, 0.16], blend: 'source-over',
               part: { n: 20, kind: 'drift', spr: 'star', colors: ['#FFFFFF', '#FF8AD0', '#8FE8FF'], r: [3, 7], a: [0.6, 1], v: [3, 7], tw: 0.85, per: [2, 4] } },
    space:   { sky: ['#0B0824', '#2E1F78'], ground: ['#4A4380', '#2C2660'], light: '#FFB86B', lightPos: [0.8, 0.2],
               part: { n: 60, kind: 'twinkle', spr: 'dot', colors: ['#FFFFFF', '#CFE3FF', '#FFE9B0'], r: [1.5, 3.5], a: [0.5, 1], tw: 0.85, per: [2, 4], area: [0, 0, 1, 0.55] } },
    crystal: { sky: ['#120B2E', '#2E1C66'], ground: ['#251A4A', '#170F33'], light: '#59F0FF', lightPos: [0.5, 0.45],
               part: { n: 20, kind: 'drift', spr: 'star', colors: ['#59F0FF', '#FF4FB0', '#B66CFF'], r: [3, 6.5], a: [0.5, 0.9], v: [3, 6], tw: 0.9, per: [2, 4] } }
  };
  var DECOR = { decor_palm: '🌴', decor_mushroom: '🍄', decor_crystal: '💎', decor_balloon: '🎈', decor_rainbow: '🌈', decor_castle: '🏰', decor_lamp: '🏮', decor_flowers: '🌷' };
  var fx = null; // this theme's lights, beams, drifting layer, particles (rebuilt with bg)
  function kit() { return MM.Scene && MM.Scene.kit; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function lit(x, y, r, hex, a, amp, per, o) { var K = kit(); if (K && fx) fx.lights.push(K.L(x, y, r, hex, a, amp, per, o)); }
  function ray(x, y, ang, len, w, hex, a, top, o) { var K = kit(); if (K && fx) fx.beams.push(K.B(x, y, ang, len, w, hex, a, top, o)); }
  function hillLine(b, y, amp, w1, w2, color, ph) {
    b.fillStyle = color; b.beginPath(); b.moveTo(0, H);
    for (var x = 0; x <= W + 6; x += 6) b.lineTo(x, y - amp * (1 + 0.55 * Math.sin(TAU * w1 * x / W + ph) + 0.3 * Math.sin(TAU * w2 * x / W + ph * 2)));
    b.lineTo(W, H); b.closePath(); b.fill();
  }
  // A tileable cloud strip that drifts slowly sideways (parallax).
  function cloudLayer(color, y0, y1, n, speed) {
    var d = Math.min(2, window.devicePixelRatio || 1), h = Math.ceil(y1 + H * 0.1), c = document.createElement('canvas');
    c.width = Math.ceil(W * d); c.height = Math.ceil(h * d);
    var g = c.getContext('2d'); g.scale(d, d); g.fillStyle = color;
    for (var i = 0; i < n; i++) {
      var x = (i + Math.random() * 0.6) * W / n, y = rnd(y0, y1), s = Math.max(10, H * rnd(0.03, 0.05));
      g.beginPath();
      [x - W, x, x + W].forEach(function (cx) {
        g.moveTo(cx + s, y); g.arc(cx, y, s, 0, TAU);
        g.moveTo(cx + s * 2.45, y - s * 0.45); g.arc(cx + s * 1.2, y - s * 0.45, s * 1.25, 0, TAU);
        g.moveTo(cx + s * 3.35, y); g.arc(cx + s * 2.4, y, s * 0.95, 0, TAU);
      });
      g.fill();
    }
    return { c: c, h: h, speed: speed, off: Math.random() * W };
  }
  function shard(b, x, y, w, h, tilt, col) {
    var tx = x + tilt, ty = y - h;
    b.fillStyle = col; b.globalAlpha = 0.9;
    b.beginPath(); b.moveTo(x - w / 2, y); b.lineTo(x - w * 0.42, y - h * 0.72); b.lineTo(tx, ty); b.lineTo(x + w * 0.42, y - h * 0.72); b.lineTo(x + w / 2, y); b.closePath(); b.fill();
    b.fillStyle = '#FFFFFF'; b.globalAlpha = 0.28;
    b.beginPath(); b.moveTo(x, y); b.lineTo(tx, ty); b.lineTo(x + w * 0.42, y - h * 0.72); b.lineTo(x + w / 2, y); b.closePath(); b.fill();
    b.globalAlpha = 0.5; b.strokeStyle = '#FFFFFF'; b.lineWidth = 1;
    b.beginPath(); b.moveTo(x - w * 0.42, y - h * 0.72); b.lineTo(tx, ty); b.lineTo(x + w * 0.42, y - h * 0.72); b.stroke();
    b.globalAlpha = 1;
  }
  function cluster(b, x, baseY, h, col) {
    [[-0.28, 0.6, -0.25], [0, 1, 0.05], [0.26, 0.72, 0.22], [0.12, 0.45, 0.4]].forEach(function (p) {
      shard(b, x + p[0] * h * 0.7, baseY, h * 0.22, h * p[1], p[2] * h * 0.3, col);
    });
    lit(x, baseY - h * 0.6, h * 0.9, col, 0.3, 0.12, 3); // crystal point light, pulsing 3s
  }
  var SCENERY = {
    meadow: function (b, gy) {
      var sx = W * 0.84, sy = H * 0.16, sr = Math.max(14, H * 0.07);
      var sg = b.createRadialGradient(sx, sy, 0, sx, sy, sr * 3.2);
      sg.addColorStop(0, 'rgba(255,240,190,.9)'); sg.addColorStop(0.35, 'rgba(255,224,138,.35)'); sg.addColorStop(1, 'rgba(255,224,138,0)');
      b.fillStyle = sg; b.fillRect(sx - sr * 3.2, sy - sr * 3.2, sr * 6.4, sr * 6.4);
      b.fillStyle = '#FFE08A'; b.beginPath(); b.arc(sx, sy, sr, 0, TAU); b.fill();
      b.fillStyle = '#FFF4C8'; b.beginPath(); b.arc(sx - sr * 0.2, sy - sr * 0.2, sr * 0.6, 0, TAU); b.fill();
      lit(sx, sy, H * 0.55, '#FFE08A', 0.28, 0.05, 6);
      [0.75, 0.95, 1.15].forEach(function (a) { ray(sx, sy, a, Math.hypot(W, H) * 0.8, H * 0.4, '#FFE08A', 0.1, 0.12); });
      hillLine(b, gy - H * 0.04, H * 0.07, 2, 3, '#A8DDB0', 0.4);
      hillLine(b, gy + 2, H * 0.045, 1, 4, '#7FCF7A', 1.9);
      fx.drift = cloudLayer('rgba(255,255,255,.8)', H * 0.06, H * 0.26, 4, 3);
    },
    volcano: function (b, gy) {
      b.fillStyle = '#6A2C55'; b.beginPath(); b.moveTo(-W * 0.05, gy + 2); b.lineTo(W * 0.14, H * 0.3); b.lineTo(W * 0.2, H * 0.3); b.lineTo(W * 0.4, gy + 2); b.closePath(); b.fill();
      var cx = W * 0.665, cy = H * 0.15;
      b.fillStyle = '#4A1E3A'; b.beginPath(); b.moveTo(W * 0.38, gy + 2); b.lineTo(W * 0.61, cy); b.quadraticCurveTo(cx, cy - H * 0.03, W * 0.72, cy); b.lineTo(W * 0.98, gy + 2); b.closePath(); b.fill();
      var cg = b.createRadialGradient(cx, cy, 0, cx, cy, H * 0.12);
      cg.addColorStop(0, 'rgba(255,210,122,.95)'); cg.addColorStop(0.4, 'rgba(255,138,42,.6)'); cg.addColorStop(1, 'rgba(255,138,42,0)');
      b.fillStyle = cg; b.fillRect(cx - H * 0.12, cy - H * 0.12, H * 0.24, H * 0.24);
      // two tapered lava flows down the cone's face (hot at the crater, cooler below)
      [[-0.02, 0.55, 0.55, -0.03], [0.018, 0.75, 0.4, 0.02]].forEach(function (f) {
        var p0x = cx + W * f[0], p0y = cy + 1, p2x = W * f[1], p2y = cy + (gy - cy) * f[2], p1x = (p0x + p2x) / 2 + W * f[3], p1y = (p0y + p2y) / 2;
        var N = 14, w0 = Math.max(6, W * 0.014), le = [], ri = [], k;
        for (k = 0; k <= N; k++) {
          var u = k / N, v = 1 - u, w = w0 * (1 - 0.7 * u) / 2;
          var x = v * v * p0x + 2 * v * u * p1x + u * u * p2x + Math.sin(k * 1.4) * W * 0.003, y = v * v * p0y + 2 * v * u * p1y + u * u * p2y;
          le.push([x - w, y]); ri.unshift([x + w, y]);
        }
        var lg = b.createLinearGradient(0, p0y, 0, p2y);
        lg.addColorStop(0, '#FFD27A'); lg.addColorStop(0.5, '#FF8A2A'); lg.addColorStop(1, 'rgba(255,110,40,.7)');
        b.fillStyle = lg; b.beginPath();
        le.concat(ri).forEach(function (p, j) { if (j) b.lineTo(p[0], p[1]); else b.moveTo(p[0], p[1]); });
        b.closePath(); b.fill();
        lit((p0x + p2x) / 2, (p0y + p2y) / 2, H * 0.12, '#FF8A2A', 0.18, 0.07, 2.5);
      });
      lit(cx, cy, H * 0.42, '#FF8A2A', 0.42, 0.08, 3);
    },
    ocean: function (b, gy) {
      var k, x;
      b.strokeStyle = 'rgba(255,255,255,.3)'; b.lineWidth = 2;
      for (k = 0; k < 3; k++) { var y = H * (0.03 + k * 0.035); b.beginPath(); for (x = 0; x <= W; x += 8) b.lineTo(x, y + Math.sin(x / 28 + k * 2) * 3); b.stroke(); }
      [[0.1, 0.16], [0.8, 0.2], [0.93, 0.12], [0.45, 0.08]].forEach(function (r) {
        var rx = W * r[0], rw = W * r[1] * 0.5, rh = H * r[1] * 0.9;
        b.fillStyle = '#1D4F8F'; b.beginPath(); b.ellipse(rx, gy + 6, rw, rh, 0, Math.PI, 0); b.fill();
        b.fillStyle = 'rgba(120,200,255,.18)'; b.beginPath(); b.ellipse(rx - rw * 0.2, gy + 6 - rh * 0.55, rw * 0.5, rh * 0.25, 0, 0, TAU); b.fill();
      });
      [0.15, 0.38, 0.62, 0.85].forEach(function (f) { ray(W * f, -10, rnd(-0.12, 0.12), H * 0.95, W * 0.13, '#BFF6FF', 0.12, 0.55, { sway: 4 * Math.PI / 180, swayPer: rnd(7, 9) }); });
      lit(W * 0.5, 0, W * 0.5, '#BFF6FF', 0.12, 0.03, 7, { sy: 0.5 });
    },
    candy: function (b, gy) {
      var sx = W * 0.2, sy = H * 0.16, sr = Math.max(14, H * 0.07);
      var sg = b.createRadialGradient(sx, sy, 0, sx, sy, sr * 3);
      sg.addColorStop(0, 'rgba(255,255,255,.95)'); sg.addColorStop(0.4, 'rgba(255,240,250,.5)'); sg.addColorStop(1, 'rgba(255,240,250,0)');
      b.fillStyle = sg; b.fillRect(sx - sr * 3, sy - sr * 3, sr * 6, sr * 6);
      b.fillStyle = '#FFF0FA'; b.beginPath(); b.arc(sx, sy, sr, 0, TAU); b.fill();
      lit(sx, sy, H * 0.5, '#FFF0FA', 0.3, 0.05, 6);
      ['#FF8AD0', '#8FE8FF', '#B9F6A6', '#FFD27A', '#C9A8FF'].forEach(function (c, i) {
        var x = W * (0.08 + i * 0.22), r = W * 0.09;
        b.fillStyle = c; b.beginPath(); b.ellipse(x, gy + 4, r, H * 0.1, 0, Math.PI, 0); b.fill();
        b.fillStyle = 'rgba(255,255,255,.35)'; b.beginPath(); b.ellipse(x - r * 0.35, gy - H * 0.06, r * 0.22, H * 0.02, -0.4, 0, TAU); b.fill();
      });
      [[0.12, '#FF6FB8'], [0.88, '#7FD8FF'], [0.66, '#FFD25A']].forEach(function (p, i) {
        var x = W * p[0], top = H * (i === 2 ? 0.3 : 0.2), r = Math.max(14, H * (i === 2 ? 0.06 : 0.08));
        b.strokeStyle = '#FFFFFF'; b.lineWidth = Math.max(5, r * 0.22); b.lineCap = 'round';
        b.beginPath(); b.moveTo(x, gy + H * 0.08); b.lineTo(x, top); b.stroke();
        b.fillStyle = p[1]; b.beginPath(); b.arc(x, top, r, 0, TAU); b.fill();
        b.strokeStyle = 'rgba(255,255,255,.9)'; b.lineWidth = Math.max(2, r * 0.14); b.beginPath();
        for (var a = 0; a < 4 * Math.PI; a += 0.2) { var q = r * 0.85 * a / (4 * Math.PI); b.lineTo(x + Math.cos(a) * q, top + Math.sin(a) * q); }
        b.stroke();
      });
      fx.drift = cloudLayer('rgba(255,255,255,.8)', H * 0.05, H * 0.22, 3, 2.5);
    },
    space: function (b, gy) {
      [[0.25, 0.22, 0.35, 'rgba(182,108,255,', '.25)'], [0.62, 0.1, 0.3, 'rgba(74,184,255,', '.20)']].forEach(function (n) {
        var x = W * n[0], y = H * n[1], r = W * n[2], g = b.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, n[3] + n[4]); g.addColorStop(1, n[3] + '0)');
        b.fillStyle = g; b.fillRect(x - r, y - r, r * 2, r * 2);
      });
      for (var i = 0; i < 40; i++) { b.fillStyle = 'rgba(255,255,255,' + (0.2 + (i % 4) / 10) + ')'; b.fillRect((i * 97) % W, (i * 41) % gy, 1.5, 1.5); }
      var px = W * 0.8, py = H * 0.2, pr = Math.max(16, H * 0.1);
      b.strokeStyle = 'rgba(255,216,168,.75)'; b.lineWidth = Math.max(3, pr * 0.12);
      b.beginPath(); b.ellipse(px, py, pr * 1.75, pr * 0.42, -0.3, Math.PI, TAU); b.stroke();
      var pg = b.createRadialGradient(px - pr * 0.35, py - pr * 0.35, pr * 0.1, px, py, pr);
      pg.addColorStop(0, '#FFE0B8'); pg.addColorStop(0.55, '#FFB86B'); pg.addColorStop(1, '#D9774A');
      b.fillStyle = pg; b.beginPath(); b.arc(px, py, pr, 0, TAU); b.fill();
      b.beginPath(); b.ellipse(px, py, pr * 1.75, pr * 0.42, -0.3, 0, Math.PI); b.stroke();
      lit(px, py, pr * 3, '#FFB86B', 0.3, 0.06, 5); // planet rim glow
    },
    crystal: function (b, gy) {
      b.fillStyle = '#1A1140'; b.beginPath(); b.moveTo(0, 0);
      for (var x = 0; x <= W; x += W / 14) { b.lineTo(x, H * rnd(0.02, 0.05)); b.lineTo(x + W / 28, H * rnd(0.08, 0.17)); }
      b.lineTo(W, 0); b.closePath(); b.fill();
      [[0.07, '#59F0FF', 1.1], [0.25, '#FF4FB0', 0.8], [0.79, '#B66CFF', 1.25], [0.94, '#59F0FF', 0.85], [0.5, '#B66CFF', 0.55]].forEach(function (c) {
        cluster(b, W * c[0], gy + 6, H * 0.3 * c[2], c[1]);
      });
    }
  };
  var GROUND = {
    meadow: function (b, gy) {
      var i, span = Math.max(10, H - gy - 14);
      b.strokeStyle = 'rgba(30,110,60,.5)'; b.lineWidth = 2;
      for (i = 0; i < 18; i++) {
        var x = (i * 89 + 23) % W, y = gy + 10 + (i * 37) % span;
        b.beginPath(); b.moveTo(x - 6, y + 6); b.lineTo(x - 3, y - 2); b.moveTo(x, y + 6); b.lineTo(x + 1, y - 4); b.moveTo(x + 6, y + 6); b.lineTo(x + 4, y - 1); b.stroke();
      }
      for (i = 0; i < 14; i++) { b.fillStyle = ['#FF8AD0', '#FFE14A', '#FFFFFF'][i % 3]; b.beginPath(); b.arc((i * 89) % W, gy + 8 + (i * 37) % span, 3, 0, TAU); b.fill(); }
    },
    volcano: function (b, gy) {
      b.lineCap = 'round'; b.lineJoin = 'round';
      for (var i = 0; i < 5; i++) {
        var x = W * (0.1 + i * 0.2) + rnd(-20, 20), y = gy + (H - gy) * rnd(0.25, 0.85), pts = [[x, y]];
        for (var k = 0; k < 4; k++) { x += rnd(14, 30); y += rnd(-8, 8); pts.push([x, y]); }
        [['#FF8A2A', 3.5], ['rgba(255,210,122,.9)', 1.2]].forEach(function (st) {
          b.strokeStyle = st[0]; b.lineWidth = st[1]; b.beginPath();
          pts.forEach(function (p, j) { if (j) b.lineTo(p[0], p[1]); else b.moveTo(p[0], p[1]); });
          b.stroke();
        });
        lit(pts[2][0], pts[2][1], 46, '#FF8A2A', 0.2, 0.08, 2.5); // lava glow
      }
      b.fillStyle = '#2A1220';
      [[0.15, 0.3], [0.45, 0.7], [0.85, 0.5]].forEach(function (r) { b.beginPath(); b.ellipse(W * r[0], gy + (H - gy) * r[1], 18, 8, 0, 0, TAU); b.fill(); });
    },
    ocean: function (b, gy) {
      var k, x;
      b.strokeStyle = 'rgba(160,120,60,.35)'; b.lineWidth = 2;
      for (k = 0; k < 4; k++) { var y = gy + (H - gy) * (0.2 + k * 0.2); b.beginPath(); for (x = 0; x <= W; x += 10) b.lineTo(x, y + Math.sin(x / 22 + k) * 2.5); b.stroke(); }
      b.strokeStyle = '#0F6A7A'; b.lineWidth = Math.max(5, W * 0.012); b.lineCap = 'round';
      [0.06, 0.27, 0.72, 0.95].forEach(function (f, i) {
        var kx = W * f, top = H * (0.28 + (i % 2) * 0.1);
        b.beginPath(); b.moveTo(kx, H); b.bezierCurveTo(kx - 24, H * 0.8, kx + 24, H * 0.55, kx - 6, top); b.stroke();
      });
      b.fillStyle = '#FFB0A0';
      [[0.4, 0.6], [0.58, 0.82]].forEach(function (s) { b.beginPath(); b.arc(W * s[0], gy + (H - gy) * s[1], 7, Math.PI, 0); b.closePath(); b.fill(); });
    },
    candy: function (b, gy) {
      var cols = ['#FF5FA2', '#59C9FF', '#FFD25A', '#8BEA4E', '#B66CFF'], span = Math.max(10, H - gy - 12);
      for (var i = 0; i < 34; i++) {
        b.save(); b.translate((i * 71 + 13) % W, gy + 8 + (i * 29) % span); b.rotate(i * 0.9);
        b.fillStyle = cols[i % 5]; b.fillRect(-5, -1.5, 10, 3); b.restore();
      }
    },
    space: function (b) {
      [[0.2, 0.75, 34], [0.6, 0.86, 26], [0.85, 0.68, 30], [0.42, 0.64, 18]].forEach(function (c) {
        var x = W * c[0], y = H * c[1], r = c[2];
        b.fillStyle = '#3A3470'; b.beginPath(); b.ellipse(x, y, r, r * 0.3, 0, 0, TAU); b.fill();
        b.strokeStyle = 'rgba(207,227,255,.2)'; b.lineWidth = 2; b.beginPath(); b.ellipse(x, y, r, r * 0.3, 0, 0, Math.PI); b.stroke();
      });
    },
    crystal: function (b, gy) {
      var cols = ['#59F0FF', '#FF4FB0', '#B66CFF'], span = Math.max(10, H - gy - 24);
      for (var i = 0; i < 9; i++) shard(b, (i * 113 + 40) % W, gy + 16 + (i * 41) % span, 8, rnd(10, 18), rnd(-3, 3), cols[i % 3]);
    }
  };
  // The habitat frame: thin light edge + an outer glow in the theme's light (no ink border).
  function frameStyle(light) {
    var v = canvas && canvas.parentNode, K = kit();
    if (!v || !v.style) return;
    v.style.border = '1.5px solid rgba(255,255,255,.16)';
    v.style.boxShadow = '0 0 28px ' + (K ? K.rgba(light, 0.25) : 'rgba(169,139,255,.25)') + ', 0 12px 32px rgba(10,4,30,.35)';
    v.style.setProperty('--hab-light', light);
  }
  function drawBackground() {
    bg = document.createElement('canvas');
    var d = Math.min(2, window.devicePixelRatio || 1);
    bg.width = W * d; bg.height = H * d;
    var b = bg.getContext('2d'); b.scale(d, d);
    var t = LOOK[MM.state.habitat.theme] ? MM.state.habitat.theme : 'meadow', Lk = LOOK[t], gy = H * 0.55, K = kit();
    fx = { lights: [], beams: [], parts: [], drift: null, blend: Lk.blend || 'lighter', shoot: t === 'space' ? { next: rnd(3, 6), t: -1 } : null };
    var sky = b.createLinearGradient(0, 0, 0, gy); sky.addColorStop(0, Lk.sky[0]); sky.addColorStop(1, Lk.sky[1]);
    b.fillStyle = sky; b.fillRect(0, 0, W, gy + 1);
    SCENERY[t](b, gy);
    var ground = b.createLinearGradient(0, gy, 0, H); ground.addColorStop(0, Lk.ground[0]); ground.addColorStop(1, Lk.ground[1]);
    b.fillStyle = ground; b.fillRect(0, gy, W, H - gy);
    b.fillStyle = 'rgba(255,255,255,0.12)'; b.fillRect(0, gy, W, 2);
    GROUND[t](b, gy);
    // decorations
    var dec = MM.state.habitat.decor;
    dec.forEach(function (id, k) {
      var x = W * (0.06 + ((k * 0.37) % 0.9)), y = gy + 6;
      b.font = Math.round(H * 0.16) + 'px sans-serif'; b.textAlign = 'center'; b.textBaseline = 'bottom';
      b.fillText(DECOR[id] || '⭐', x, y + H * 0.06);
    });
    if (K) fx.parts = K.makeParts(Lk.part, W, H, MM.state.settings.fancy === false ? 1 / 3 : 1);
    frameStyle(Lk.light);
  }
  // Per frame: only drawImage, alpha and position math (sprites come from MM.Scene.kit).
  function drawFx(t, dt, calm) {
    var K = kit(); if (!K || !fx) return;
    var d = Math.min(2, window.devicePixelRatio || 1), tt = calm ? 1.7 : t, f = fx.drift, s = fx.shoot;
    if (f) {
      var off = calm ? f.off : (f.off + t * f.speed) % W;
      ctx.globalAlpha = 1; ctx.drawImage(f.c, -off, 0, W, f.h); ctx.drawImage(f.c, W - off - 0.5, 0, W, f.h);
    }
    ctx.globalCompositeOperation = 'lighter';
    K.drawBeams(ctx, fx.beams, tt, d, calm);
    K.drawLights(ctx, fx.lights, tt, calm);
    ctx.globalCompositeOperation = fx.blend;
    K.drawParts(ctx, fx.parts, tt, calm ? 0 : dt, calm);
    if (s && !calm && MM.state.settings.fancy !== false) { // shooting star every 6-10s
      if (s.t < 0) {
        s.next -= dt;
        if (s.next <= 0) { s.t = 0; s.x = W * rnd(0.3, 0.9); s.y = H * rnd(0.04, 0.2); s.vx = -Math.max(260, W * 0.6); s.vy = H * 0.3; }
      } else {
        s.t += dt;
        if (s.t > 0.9) { s.t = -1; s.next = rnd(6, 10); } else {
          var sp = K.dot('#FFFFFF'), fade = Math.sin(Math.PI * s.t / 0.9);
          ctx.globalCompositeOperation = 'lighter';
          for (var k = 0; k < 8; k++) {
            var q = Math.max(0, s.t - k * 0.02), r = 4 - k * 0.4;
            ctx.globalAlpha = fade * (1 - k / 8); ctx.drawImage(sp, s.x + s.vx * q - r, s.y + s.vy * q - r, r * 2, r * 2);
          }
        }
      }
    }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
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
    drawFx(ts / 1000, dt, calm);
    var shSpr = kit() ? kit().shadow() : null;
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
      var sk = 1 - Math.min(0.45, (m.hop - m.drop) / 180);
      if (shSpr) { ctx.globalAlpha = 1; ctx.drawImage(shSpr, m.x - s * 0.4 * sk, m.y - s * 0.1 * sk, s * 0.8 * sk, s * 0.2 * sk); }
      else { ctx.fillStyle = 'rgba(10,4,30,0.35)'; ctx.beginPath(); ctx.ellipse(m.x, m.y, s * 0.32, s * 0.08, 0, 0, 7); ctx.fill(); }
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

  return { init: init, place: place, remove: remove, tick: tick, tankFull: tankFull, collect: collect, TANK_CAP: TANK_CAP, LOOK: LOOK };
})();
