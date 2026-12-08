/* =====================================================================
   MIX MONSTERS - renderer.js
   Draws every monster with code (Canvas 2D) from the parts in its look:
   body, colors, eyes, mouth, top, side, pattern, aura (+ hat/accessory).
   Drawing happens in a 100 x 100 space, then is scaled. Results are
   cached as image URLs so cheap Chromebooks stay smooth.

   v3 "Glow Lab" look (design/ART-DIRECTION.md section 5): monsters read
   as glossy vinyl toys. Key light from the upper left, violet-tinted
   shadows (never black or grey), contact shadow, rim light, specular
   shine, tinted outlines and catchlight eyes. All of it is baked into
   the cached image, so it costs nothing per frame.
   ===================================================================== */
window.MM = window.MM || {};

MM.Render = (function () {
  var INK = '#1A0F3D';     // --edge-ink: eyes, pupils, mouths
  var OL = INK;            // part outline; tinted per monster while painting
  var CACHE_V = 'v3|';     // cache key prefix: old cached pictures never show
  var cache = {};
  var scratch = {};        // reusable layer canvases (never shown)
  // Per-picture settings, set by paint(). k = device pixels per unit:
  // shadowBlur and shadowOffset ignore ctx.scale, so they are multiplied by k.
  var R = { k: 1, size: 100, small: false, big: false, wMul: 1 };

  /* ---------- color helpers ---------- */
  function hexToRgb(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgbToHex(r) { return '#' + r.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function shade(h, amt) { // amt -100..100
    var c = hexToRgb(h);
    return rgbToHex(c.map(function (v) { return amt < 0 ? v * (1 + amt / 100) : v + (255 - v) * amt / 100; }));
  }
  function rgba(h, a) { var c = hexToRgb(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function lum(h) { var c = hexToRgb(h); return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255; }
  function mix(a, b, t) { var x = hexToRgb(a), y = hexToRgb(b); return rgbToHex(x.map(function (v, i) { return v + (y[i] - v) * t; })); }
  function vio(a) { return 'rgba(26,10,60,' + a + ')'; }        // violet shadow tint
  function wht(a) { return 'rgba(255,255,255,' + a + ')'; }
  function pw(w) { return R.small ? Math.max(w, 1.6) : w; }     // pattern line width
  function noShadow(ctx) { ctx.shadowColor = 'rgba(0,0,0,0)'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0; }

  /* ---------- noise-free gradient sprites ----------
     Canvas gradients are dithered (random +-1 noise per pixel), which makes the
     cached PNGs bigger and much slower to encode. The large soft gradients are
     computed here pixel by pixel once, then drawn scaled with drawImage
     (smooth, no noise). Small ones (eyes, thin sheen/rim strokes) stay gradients. */
  var SPR = {}, COL = null;
  var WH = [255, 255, 255], VI = [26, 10, 60];
  function sprite(key, w, hgt, fn) {
    if (SPR[key]) return SPR[key];
    var c = document.createElement('canvas'); c.width = w; c.height = hgt;
    var x = c.getContext('2d'), im = x.createImageData(w, hgt), d = im.data;
    for (var j = 0; j < hgt; j++) for (var i = 0; i < w; i++) {
      var v = fn((i + 0.5) / w, (j + 0.5) / hgt), o = (j * w + i) * 4;
      d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = Math.round(v[3] * 255);
    }
    x.putImageData(im, 0, 0);
    return (SPR[key] = c);
  }
  function ramp(stops, t) { // stops: [t, rgb, alpha], two stops may share a t
    if (t <= stops[0][0]) return stops[0][1].concat(stops[0][2]);
    for (var i = 1; i < stops.length; i++) {
      var b = stops[i];
      if (t <= b[0]) {
        var a = stops[i - 1], f = (t - a[0]) / ((b[0] - a[0]) || 1);
        return [a[1][0] + (b[1][0] - a[1][0]) * f, a[1][1] + (b[1][1] - a[1][1]) * f, a[1][2] + (b[1][2] - a[1][2]) * f, a[2] + (b[2] - a[2]) * f];
      }
    }
    var z = stops[stops.length - 1]; return z[1].concat(z[2]);
  }
  // t = 0 at the centre, 1 at the edge of the inscribed circle
  function radial(key, n, stops) { return sprite(key, n, n, function (u, v) { return ramp(stops, Math.sqrt((u - 0.5) * (u - 0.5) + (v - 0.5) * (v - 0.5)) * 2); }); }
  // a linear gradient in 100-unit space, drawn over (0, 0, 100, 100)
  function linear100(key, x0, y0, x1, y1, stops) {
    var dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy;
    return sprite(key, 64, 64, function (u, v) { return ramp(stops, ((u * 100 - x0) * dx + (v * 100 - y0) * dy) / l2); });
  }
  /* A noise-free gradient as a fill/stroke style over 0..100 (pattern of a
     linear100 sprite); falls back to a plain canvas gradient on old browsers. */
  function smoothStyle(ctx, key, x0, y0, x1, y1, stops) {
    var p = ctx.createPattern(linear100(key, x0, y0, x1, y1, stops), 'no-repeat');
    if (p && p.setTransform && window.DOMMatrix) { p.setTransform(new DOMMatrix([100 / 64, 0, 0, 100 / 64, 0, 0])); return p; }
    var g = ctx.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(function (st) { g.addColorStop(st[0], 'rgba(' + st[1].map(Math.round).join(',') + ',' + st[2] + ')'); });
    return g;
  }
  function glowSprite(col) { // same soft glow as before: alpha .6 inside r10, 0 at r50
    var c = hexToRgb(col);
    return sprite('g' + col, 64, 64, function (u, v) { var r = Math.sqrt((u - 0.5) * (u - 0.5) + (v - 0.5) * (v - 0.5)) * 100; return c.concat(r <= 10 ? 0.6 : r >= 50 ? 0 : 0.6 * (1 - (r - 10) / 40)); });
  }
  /* 4. base fill: c1, then c1 -> c2 from 55% down (call inside the body clip). */
  function bodyFill(ctx, c1, c2, top, h) {
    if (!COL) { COL = document.createElement('canvas'); COL.width = 1; COL.height = 100; }
    var x = COL.getContext('2d'), im = x.createImageData(1, 100), d = im.data, a = hexToRgb(c1), b = hexToRgb(c2);
    for (var j = 0; j < 100; j++) {
      var t = Math.max(0, Math.min(1, (j + 0.5 - top) / h)), f = t < 0.55 ? 0 : (t - 0.55) / 0.45;
      d[j * 4] = a[0] + (b[0] - a[0]) * f; d[j * 4 + 1] = a[1] + (b[1] - a[1]) * f; d[j * 4 + 2] = a[2] + (b[2] - a[2]) * f; d[j * 4 + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    ctx.drawImage(COL, 0, 0, 1, 100, 0, 0, 100, 100);
  }

  /* ---------- body shapes ---------- */
  var SHAPES = {
    round:     { top: 35, bottom: 89, rx: 28, faceY: 58, faceW: 11 },
    blob:      { top: 37, bottom: 89, rx: 30, faceY: 59, faceW: 11 },
    tall:      { top: 28, bottom: 92, rx: 21, faceY: 50, faceW: 9 },
    wide:      { top: 44, bottom: 88, rx: 37, faceY: 62, faceW: 13 },
    bean:      { top: 33, bottom: 91, rx: 26, faceY: 56, faceW: 10 },
    drop:      { top: 30, bottom: 92, rx: 26, faceY: 66, faceW: 10 },
    cloud:     { top: 40, bottom: 87, rx: 34, faceY: 62, faceW: 12 },
    square:    { top: 36, bottom: 90, rx: 26, faceY: 57, faceW: 11 },
    ghost:     { top: 31, bottom: 90, rx: 27, faceY: 55, faceW: 11 },
    star:      { top: 26, bottom: 92, rx: 30, faceY: 62, faceW: 9 },
    pear:      { top: 36, bottom: 91, rx: 29, faceY: 60, faceW: 9 },
    gem:       { top: 30, bottom: 92, rx: 26, faceY: 58, faceW: 10 },
    funnel:    { top: 34, bottom: 92, rx: 31, faceY: 49, faceW: 12 },
    cone:      { top: 24, bottom: 90, rx: 29, faceY: 64, faceW: 8 },
    hourglass: { top: 34, bottom: 91, rx: 26, faceY: 46, faceW: 10 }
  };

  function bodyPath(ctx, body) {
    ctx.beginPath();
    switch (body) {
      case 'round': ctx.ellipse(50, 62, 28, 27, 0, 0, Math.PI * 2); break;
      case 'blob':
        ctx.moveTo(50, 37);
        ctx.bezierCurveTo(70, 35, 82, 50, 80, 66);
        ctx.bezierCurveTo(79, 82, 68, 90, 50, 89);
        ctx.bezierCurveTo(30, 90, 18, 82, 20, 66);
        ctx.bezierCurveTo(21, 48, 32, 38, 50, 37); break;
      case 'tall':
        ctx.moveTo(29, 49); ctx.arc(50, 49, 21, Math.PI, 0); ctx.lineTo(71, 71);
        ctx.arc(50, 71, 21, 0, Math.PI); ctx.closePath(); break;
      case 'wide': ctx.ellipse(50, 66, 37, 22, 0, 0, Math.PI * 2); break;
      case 'bean':
        ctx.moveTo(50, 33);
        ctx.bezierCurveTo(70, 32, 78, 50, 75, 64);
        ctx.bezierCurveTo(73, 82, 64, 91, 49, 91);
        ctx.bezierCurveTo(32, 91, 23, 80, 25, 64);
        ctx.bezierCurveTo(26, 48, 32, 34, 50, 33); break;
      case 'drop':
        ctx.moveTo(50, 30);
        ctx.bezierCurveTo(58, 44, 76, 52, 76, 68);
        ctx.arc(50, 68, 26, 0, Math.PI);
        ctx.bezierCurveTo(24, 52, 42, 44, 50, 30); break;
      case 'cloud':
        ctx.moveTo(22, 80);
        ctx.arc(26, 66, 13, Math.PI * 0.6, Math.PI * 1.5);
        ctx.arc(40, 52, 13, Math.PI * 1.1, Math.PI * 1.8);
        ctx.arc(58, 50, 14, Math.PI * 1.2, Math.PI * 1.9);
        ctx.arc(73, 64, 13, Math.PI * 1.4, Math.PI * 0.4);
        ctx.quadraticCurveTo(50, 92, 22, 80); break;
      case 'square': roundRect(ctx, 24, 36, 52, 54, 15); break;
      case 'ghost':
        ctx.moveTo(23, 58); ctx.arc(50, 58, 27, Math.PI, 0); ctx.lineTo(77, 86);
        for (var i = 0; i < 4; i++) { var x0 = 77 - i * 13.5; ctx.quadraticCurveTo(x0 - 3.4, 94, x0 - 6.75, 87); ctx.quadraticCurveTo(x0 - 10, 80, x0 - 13.5, 87); }
        ctx.closePath(); break;
      case 'star':
        for (var k = 0; k < 10; k++) {
          var r = k % 2 === 0 ? 36 : 23, a = -Math.PI / 2 + k * Math.PI / 5;
          var px = 50 + Math.cos(a) * r, py = 63 + Math.sin(a) * r;
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); break;
      case 'pear':
        ctx.moveTo(50, 36);
        ctx.bezierCurveTo(64, 36, 66, 52, 72, 60);
        ctx.bezierCurveTo(82, 72, 76, 91, 50, 91);
        ctx.bezierCurveTo(24, 91, 18, 72, 28, 60);
        ctx.bezierCurveTo(34, 52, 36, 36, 50, 36); break;
      case 'gem':
        ctx.moveTo(50, 30); ctx.lineTo(76, 46); ctx.lineTo(76, 74); ctx.lineTo(50, 92); ctx.lineTo(24, 74); ctx.lineTo(24, 46); ctx.closePath(); break;
      case 'funnel':
        ctx.moveTo(19, 40); ctx.quadraticCurveTo(50, 28, 81, 40);
        ctx.quadraticCurveTo(80, 50, 66, 62); ctx.quadraticCurveTo(58, 72, 58, 90);
        ctx.quadraticCurveTo(50, 95, 42, 90); ctx.quadraticCurveTo(42, 72, 34, 62);
        ctx.quadraticCurveTo(20, 50, 19, 40); break;
      case 'cone':
        ctx.moveTo(50, 24); ctx.quadraticCurveTo(54, 24, 56, 29); ctx.lineTo(79, 82);
        ctx.quadraticCurveTo(81, 90, 72, 90); ctx.lineTo(28, 90); ctx.quadraticCurveTo(19, 90, 21, 82);
        ctx.lineTo(44, 29); ctx.quadraticCurveTo(46, 24, 50, 24); break;
      case 'hourglass':
        ctx.moveTo(26, 36); ctx.lineTo(74, 36); ctx.quadraticCurveTo(78, 36, 76, 42);
        ctx.quadraticCurveTo(70, 58, 60, 63); ctx.quadraticCurveTo(70, 68, 76, 84);
        ctx.quadraticCurveTo(78, 91, 72, 91); ctx.lineTo(28, 91); ctx.quadraticCurveTo(22, 91, 24, 84);
        ctx.quadraticCurveTo(30, 68, 40, 63); ctx.quadraticCurveTo(30, 58, 24, 42);
        ctx.quadraticCurveTo(22, 36, 26, 36); break;
      default: ctx.arc(50, 62, 28, 0, Math.PI * 2);
    }
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  /* Outlines use the monster's tinted edge (OL) and the width for this size (R.wMul). */
  function stroke(ctx, w, col) { ctx.lineWidth = (w || 2.4) * R.wMul; ctx.strokeStyle = col || OL; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
  function fillStroke(ctx, fill, w, col) { ctx.fillStyle = fill; ctx.fill(); stroke(ctx, w, col); }
  function circle(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }
  function star(ctx, x, y, r, points, inner) {
    ctx.beginPath(); points = points || 5; inner = inner || 0.45;
    for (var i = 0; i < points * 2; i++) {
      var rr = i % 2 ? r * inner : r, a = -Math.PI / 2 + i * Math.PI / points;
      ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
  }
  function heart(ctx, x, y, s) {
    ctx.beginPath(); ctx.moveTo(x, y + s * 0.35);
    ctx.bezierCurveTo(x - s, y - s * 0.4, x - s * 0.4, y - s, x, y - s * 0.35);
    ctx.bezierCurveTo(x + s * 0.4, y - s, x + s, y - s * 0.4, x, y + s * 0.35);
  }
  function note(ctx, x, y, s, color) {
    ctx.fillStyle = color; ctx.strokeStyle = color; ctx.lineWidth = s * 0.28;
    ctx.beginPath(); ctx.ellipse(x, y, s * 0.55, s * 0.4, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + s * 0.5, y); ctx.lineTo(x + s * 0.5, y - s * 1.6); ctx.lineTo(x + s * 1.1, y - s * 1.2); ctx.stroke();
  }
  function bolt(ctx, x, y, s, color) {
    ctx.beginPath(); ctx.moveTo(x + s * 0.2, y - s); ctx.lineTo(x - s * 0.5, y + s * 0.1); ctx.lineTo(x, y + s * 0.1);
    ctx.lineTo(x - s * 0.2, y + s); ctx.lineTo(x + s * 0.5, y - s * 0.15); ctx.lineTo(x, y - s * 0.15); ctx.closePath();
    ctx.fillStyle = color; ctx.fill(); stroke(ctx, 1.2);
  }
  function snowflake(ctx, x, y, s) {
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
    for (var i = 0; i < 3; i++) { var a = i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * s, y - Math.sin(a) * s); ctx.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); ctx.stroke(); }
    ctx.strokeStyle = '#7ab8dd'; ctx.lineWidth = 0.6;
    for (var j = 0; j < 3; j++) { var b = j * Math.PI / 3; ctx.beginPath(); ctx.moveTo(x - Math.cos(b) * s, y - Math.sin(b) * s); ctx.lineTo(x + Math.cos(b) * s, y + Math.sin(b) * s); ctx.stroke(); }
  }
  function sparkle(ctx, x, y, s, color) {
    ctx.beginPath(); ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s, y); ctx.quadraticCurveTo(x, y, x, y + s);
    ctx.quadraticCurveTo(x, y, x - s, y); ctx.quadraticCurveTo(x, y, x, y - s); ctx.fillStyle = color; ctx.fill();
  }
  function leafShape(ctx, x, y, s, ang, color) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(s * 0.7, -s * 0.6, 0, -s * 1.6); ctx.quadraticCurveTo(-s * 0.7, -s * 0.6, 0, 0);
    ctx.fillStyle = color; ctx.fill(); stroke(ctx, 1.4);
    ctx.beginPath(); ctx.moveTo(0, -s * 0.1); ctx.lineTo(0, -s * 1.3); ctx.strokeStyle = shade(color, -30); ctx.lineWidth = 0.8; ctx.stroke();
    ctx.restore();
  }
  function flameShape(ctx, x, y, s) {
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.bezierCurveTo(x - s * 0.9, y - s * 0.2, x - s * 0.5, y - s * 1.1, x - s * 0.1, y - s * 1.7);
    ctx.bezierCurveTo(x, y - s * 1.2, x + s * 0.3, y - s * 1.1, x + s * 0.35, y - s * 1.35);
    ctx.bezierCurveTo(x + s * 0.9, y - s * 0.8, x + s * 0.8, y - s * 0.1, x, y);
  }

  /* ---------- parts ---------- */
  function drawAuraBack(ctx, L, sh) {
    var a = L.aura;
    if (a === 'glow' || a === 'cosmic') {
      var col = a === 'cosmic' ? '#9a6bff' : L.c2;
      ctx.drawImage(glowSprite(col), 0, 12, 100, 100);
    } else if (a === 'rainbow') {
      var cols = ['#ff5a5a', '#ffa53a', '#ffe14a', '#5fd36a', '#4aa8ff', '#a070ff'];
      cols.forEach(function (c, i) { ctx.beginPath(); ctx.arc(50, 74, 48 - i * 4, Math.PI * 1.05, Math.PI * 1.95); ctx.strokeStyle = rgba(c, 0.75); ctx.lineWidth = 4; ctx.stroke(); });
    } else if (a === 'flame') {
      [[30, 80, 16], [70, 80, 16], [50, 62, 26]].forEach(function (f) {
        flameShape(ctx, f[0], f[1], f[2]); ctx.fillStyle = rgba('#ff7a1a', 0.75); ctx.fill();
        flameShape(ctx, f[0], f[1] - 2, f[2] * 0.6); ctx.fillStyle = rgba('#ffd23f', 0.8); ctx.fill();
      });
    }
  }
  function drawAuraFront(ctx, L, sh) {
    var a = L.aura, i;
    if (a === 'sparkle') { [[14, 34, 6], [86, 40, 5], [82, 84, 4], [16, 78, 4]].forEach(function (p) { sparkle(ctx, p[0], p[1], p[2], '#fff6a8'); sparkle(ctx, p[0], p[1], p[2] * 0.5, '#ffffff'); }); }
    else if (a === 'snow') { [[13, 40, 4], [87, 34, 5], [86, 76, 3.5], [12, 82, 3.5]].forEach(function (p) { snowflake(ctx, p[0], p[1], p[2]); }); }
    else if (a === 'notes') { note(ctx, 12, 44, 5, '#a070ff'); note(ctx, 84, 36, 4.5, '#ff5ac8'); note(ctx, 86, 78, 4, '#4aa8ff'); }
    else if (a === 'bubbles') { [[13, 46, 4], [86, 40, 5], [88, 72, 3], [12, 76, 3]].forEach(function (p) { circle(ctx, p[0], p[1], p[2]); ctx.fillStyle = 'rgba(200,240,255,0.5)'; ctx.fill(); ctx.strokeStyle = 'rgba(80,150,220,0.9)'; ctx.lineWidth = 1.2; ctx.stroke(); circle(ctx, p[0] - p[2] * 0.35, p[1] - p[2] * 0.35, p[2] * 0.25); ctx.fillStyle = '#fff'; ctx.fill(); }); }
    else if (a === 'zap') { bolt(ctx, 13, 44, 7, '#ffe14a'); bolt(ctx, 88, 66, 6, '#ffe14a'); }
    else if (a === 'stars' || a === 'cosmic') {
      [[12, 36, 4], [88, 32, 3.5], [87, 80, 3], [14, 84, 2.5]].forEach(function (p) { star(ctx, p[0], p[1], p[2]); ctx.fillStyle = a === 'cosmic' ? '#ffffff' : '#ffe14a'; ctx.fill(); });
    } else if (a === 'steam') {
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      for (i = 0; i < 3; i++) { var x = 36 + i * 14, y = sh.top - 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x - 5, y - 5, x + 5, y - 9, x, y - 15); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(120,150,190,0.5)'; ctx.lineWidth = 0.8;
      for (i = 0; i < 3; i++) { var x2 = 36 + i * 14, y2 = sh.top - 4; ctx.beginPath(); ctx.moveTo(x2, y2); ctx.bezierCurveTo(x2 - 5, y2 - 5, x2 + 5, y2 - 9, x2, y2 - 15); ctx.stroke(); }
    } else if (a === 'leaves') { leafShape(ctx, 14, 50, 5, -0.6, '#6fd36a'); leafShape(ctx, 87, 42, 4.5, 0.7, '#9be15a'); leafShape(ctx, 86, 84, 4, 1.8, '#4fc45a'); }
  }

  function drawSideBack(ctx, L, sh, c1, c2) {
    var s = L.side, y = sh.faceY + 4, rx = sh.rx;
    if (s === 'wings') {
      [-1, 1].forEach(function (d) {
        ctx.beginPath(); ctx.moveTo(50 + d * (rx - 6), y - 8);
        ctx.quadraticCurveTo(50 + d * (rx + 14), y - 26, 50 + d * (rx + 24), y - 14);
        ctx.quadraticCurveTo(50 + d * (rx + 18), y - 8, 50 + d * (rx + 19), y);
        ctx.quadraticCurveTo(50 + d * (rx + 12), y - 3, 50 + d * (rx + 11), y + 6);
        ctx.quadraticCurveTo(50 + d * (rx + 4), y, 50 + d * (rx - 4), y + 8);
        fillStroke(ctx, shade(c2, -15), 2);
      });
    } else if (s === 'bird') {
      [-1, 1].forEach(function (d) {
        for (var i = 2; i >= 0; i--) {
          ctx.beginPath(); ctx.ellipse(50 + d * (rx + 6 + i * 3), y - 4 + i * 5, 13 - i * 2, 5, d * (0.5 + i * 0.25), 0, Math.PI * 2);
          fillStroke(ctx, i % 2 ? c2 : shade(c1, 10), 1.8);
        }
      });
    } else if (s === 'fins') {
      [-1, 1].forEach(function (d) {
        ctx.beginPath(); ctx.moveTo(50 + d * (rx - 5), y - 2); ctx.quadraticCurveTo(50 + d * (rx + 16), y - 6, 50 + d * (rx + 12), y + 12);
        ctx.quadraticCurveTo(50 + d * (rx + 4), y + 10, 50 + d * (rx - 4), y + 10); fillStroke(ctx, shade(c2, -10), 2);
      });
    } else if (s === 'tail') {
      ctx.beginPath(); ctx.moveTo(60, sh.bottom - 8); ctx.quadraticCurveTo(95, sh.bottom - 4, 88, sh.bottom - 30);
      ctx.quadraticCurveTo(86, sh.bottom - 38, 80, sh.bottom - 34); ctx.quadraticCurveTo(86, sh.bottom - 16, 62, sh.bottom - 14);
      fillStroke(ctx, c2, 2);
      circle(ctx, 84, sh.bottom - 33, 5); fillStroke(ctx, '#ffffff', 1.6);
    } else if (s === 'tentacles') {
      for (var t = 0; t < 5; t++) {
        var x = 31 + t * 9.5;
        ctx.beginPath(); ctx.moveTo(x, sh.bottom - 10);
        ctx.bezierCurveTo(x - 4, sh.bottom, x + 5, sh.bottom + 3, x + (t % 2 ? 3 : -3), sh.bottom + 8);
        ctx.lineWidth = 6.5; ctx.strokeStyle = OL; ctx.lineCap = 'round'; ctx.stroke();
        ctx.lineWidth = 3.8; ctx.strokeStyle = c2; ctx.stroke();
      }
    } else if (s === 'feet') {
      [-1, 1].forEach(function (d) {
        ctx.beginPath(); ctx.ellipse(50 + d * Math.min(15, rx * 0.55), sh.bottom + 1, 8.5, 5, 0, 0, Math.PI * 2);
        fillStroke(ctx, shade(c2, -6), 2.2);
      });
    }
  }
  function drawArms(ctx, L, sh, c1, c2) {
    if (L.side !== 'arms') return;
    var y = sh.faceY + 16;
    [-1, 1].forEach(function (d) {
      var hx = 50 + d * (sh.rx * (L.body === 'cone' || L.body === 'funnel' ? 0.65 : 0.92));
      ctx.beginPath(); ctx.ellipse(hx + d * 3, y, 7, 4.6, d * 0.5, 0, Math.PI * 2);
      fillStroke(ctx, shade(c1, -8), 2);
    });
  }

  function drawTopBack(ctx, L, sh, c1, c2) {
    var t = L.top, ty = sh.top, ex = Math.min(16, sh.rx * 0.6);
    if (t === 'ears') {
      [-1, 1].forEach(function (d) { circle(ctx, 50 + d * ex, ty + 6, 8); fillStroke(ctx, c1); circle(ctx, 50 + d * ex, ty + 6, 4.2); ctx.fillStyle = '#ffb3c8'; ctx.fill(); });
    } else if (t === 'catears') {
      [-1, 1].forEach(function (d) {
        ctx.beginPath(); ctx.moveTo(50 + d * (ex - 9), ty + 8); ctx.lineTo(50 + d * (ex + 2), ty - 12); ctx.lineTo(50 + d * (ex + 9), ty + 10); ctx.closePath(); fillStroke(ctx, c1);
        ctx.beginPath(); ctx.moveTo(50 + d * (ex - 4), ty + 6); ctx.lineTo(50 + d * (ex + 2), ty - 5); ctx.lineTo(50 + d * (ex + 5), ty + 7); ctx.closePath(); ctx.fillStyle = '#ffb3c8'; ctx.fill();
      });
    } else if (t === 'bunny') {
      [-1, 1].forEach(function (d) {
        ctx.beginPath(); ctx.ellipse(50 + d * 9, ty - 12, 6.5, 17, d * 0.2, 0, Math.PI * 2); fillStroke(ctx, c1);
        ctx.beginPath(); ctx.ellipse(50 + d * 9, ty - 11, 3, 12, d * 0.2, 0, Math.PI * 2); ctx.fillStyle = '#ffb3c8'; ctx.fill();
      });
    } else if (t === 'antenna') {
      [-1, 1].forEach(function (d) {
        ctx.beginPath(); ctx.moveTo(50 + d * 6, ty + 4); ctx.quadraticCurveTo(50 + d * 8, ty - 10, 50 + d * 14, ty - 14); stroke(ctx, 2.2);
        circle(ctx, 50 + d * 14, ty - 14, 3.6); fillStroke(ctx, c2, 1.8);
      });
    } else if (t === 'leaf') {
      ctx.beginPath(); ctx.moveTo(50, ty + 3); ctx.lineTo(50, ty - 6); stroke(ctx, 2.2);
      leafShape(ctx, 50, ty - 5, 9, 0.6, '#5fd36a');
    } else if (t === 'sprout') {
      ctx.beginPath(); ctx.moveTo(50, ty + 3); ctx.lineTo(50, ty - 6); stroke(ctx, 2.2);
      leafShape(ctx, 50, ty - 5, 7, -0.9, '#6fdc5a'); leafShape(ctx, 50, ty - 5, 7, 0.9, '#9be15a');
    } else if (t === 'flower') {
      ctx.beginPath(); ctx.moveTo(50, ty + 3); ctx.lineTo(50, ty - 7); stroke(ctx, 2.2);
      for (var p = 0; p < 5; p++) { var a = p * Math.PI * 2 / 5; circle(ctx, 50 + Math.cos(a) * 5, ty - 10 + Math.sin(a) * 5, 3.6); fillStroke(ctx, '#ff8ad8', 1.4); }
      circle(ctx, 50, ty - 10, 3); fillStroke(ctx, '#ffe14a', 1.4);
    } else if (t === 'cherry') {
      ctx.beginPath(); ctx.moveTo(50, ty - 4); ctx.quadraticCurveTo(52, ty - 14, 58, ty - 16); stroke(ctx, 2);
      circle(ctx, 50, ty - 1, 6); fillStroke(ctx, '#e8233a'); circle(ctx, 48, ty - 3, 1.6); ctx.fillStyle = '#fff'; ctx.fill();
    } else if (t === 'flame') {
      flameShape(ctx, 50, ty + 6, 15); fillStroke(ctx, '#ff7a1a', 2);
      flameShape(ctx, 50, ty + 4, 8); ctx.fillStyle = '#ffe14a'; ctx.fill();
    } else if (t === 'spikes') {
      for (var k = -2; k <= 2; k++) {
        var x = 50 + k * Math.min(10, sh.rx * 0.36), yy = ty + Math.abs(k) * 3 + 5;
        ctx.beginPath(); ctx.moveTo(x - 5, yy + 3); ctx.lineTo(x, yy - 11); ctx.lineTo(x + 5, yy + 3); ctx.closePath(); fillStroke(ctx, shade(c2, -10), 2);
      }
    } else if (t === 'fin') {
      ctx.beginPath(); ctx.moveTo(42, ty + 5); ctx.quadraticCurveTo(52, ty - 6, 58, ty - 14); ctx.quadraticCurveTo(58, ty - 2, 60, ty + 6); ctx.closePath(); fillStroke(ctx, shade(c1, -15));
    } else if (t === 'bolt') {
      bolt(ctx, 50, ty - 6, 11, '#ffe14a');
    } else if (t === 'clock') {
      [-1, 1].forEach(function (d) {
        ctx.beginPath(); ctx.arc(50 + d * 12, ty + 2, 7, Math.PI * 1.0, 0); ctx.closePath(); fillStroke(ctx, '#c9a86b', 2);
      });
      ctx.beginPath(); ctx.moveTo(50, ty + 2); ctx.lineTo(50, ty - 6); stroke(ctx, 2.2); circle(ctx, 50, ty - 7, 2.6); fillStroke(ctx, '#c9a86b', 1.6);
    } else if (t === 'petals') {
      for (var q = 0; q < 12; q++) {
        var an = q * Math.PI / 6; ctx.save(); ctx.translate(50, 62); ctx.rotate(an);
        ctx.beginPath(); ctx.ellipse(0, -33, 6, 11, 0, 0, Math.PI * 2); fillStroke(ctx, '#ffd23f', 1.8); ctx.restore();
      }
    } else if (t === 'ring') {
      ctx.beginPath(); ctx.ellipse(50, 64, 42, 10, -0.18, Math.PI, Math.PI * 2); ctx.lineWidth = 7; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = '#ffd86b'; ctx.stroke();
    }
  }
  function drawTopFront(ctx, L, sh, c1, c2) {
    var t = L.top, ty = sh.top, ex = Math.min(16, sh.rx * 0.6);
    if (t === 'horns') {
      [-1, 1].forEach(function (d) {
        ctx.beginPath(); ctx.moveTo(50 + d * (ex - 5), ty + 7); ctx.quadraticCurveTo(50 + d * (ex + 2), ty - 6, 50 + d * (ex + 9), ty - 9);
        ctx.quadraticCurveTo(50 + d * (ex + 6), ty + 2, 50 + d * (ex + 4), ty + 9); ctx.closePath(); fillStroke(ctx, L.c3 || '#fff1d0', 2);
      });
    } else if (t === 'crown') {
      ctx.beginPath(); ctx.moveTo(38, ty + 4); ctx.lineTo(37, ty - 10); ctx.lineTo(44, ty - 3); ctx.lineTo(50, ty - 13); ctx.lineTo(56, ty - 3); ctx.lineTo(63, ty - 10); ctx.lineTo(62, ty + 4); ctx.closePath();
      fillStroke(ctx, '#ffc21a', 2); circle(ctx, 50, ty - 1, 2.2); ctx.fillStyle = '#e8233a'; ctx.fill();
    } else if (t === 'cap') {
      ctx.beginPath(); ctx.moveTo(22, ty + 16); ctx.quadraticCurveTo(22, ty - 14, 50, ty - 14); ctx.quadraticCurveTo(78, ty - 14, 78, ty + 16); ctx.quadraticCurveTo(50, ty + 22, 22, ty + 16);
      fillStroke(ctx, L.c3 || '#e8453a', 2.2);
      [[38, ty - 3, 4], [56, ty - 6, 5], [68, ty + 8, 3], [30, ty + 10, 3]].forEach(function (s) { circle(ctx, s[0], s[1], s[2]); ctx.fillStyle = '#fff'; ctx.fill(); });
    } else if (t === 'tuft') {
      ctx.beginPath(); ctx.moveTo(42, ty + 5); ctx.quadraticCurveTo(38, ty - 8, 46, ty - 10); ctx.quadraticCurveTo(46, ty - 2, 50, ty - 3);
      ctx.quadraticCurveTo(52, ty - 14, 60, ty - 10); ctx.quadraticCurveTo(56, ty - 3, 58, ty + 5); fillStroke(ctx, shade(c1, -12), 2);
    } else if (t === 'halo') {
      ctx.beginPath(); ctx.ellipse(50, ty - 9, 14, 4.5, 0, 0, Math.PI * 2); ctx.lineWidth = 5.5; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = '#ffd23f'; ctx.stroke();
    } else if (t === 'unihorn') {
      ctx.beginPath(); ctx.moveTo(44, ty + 4); ctx.lineTo(50, ty - 22); ctx.lineTo(56, ty + 4); ctx.closePath();
      var g = ctx.createLinearGradient(44, ty, 56, ty - 22); g.addColorStop(0, '#ff8ad8'); g.addColorStop(0.5, '#ffe14a'); g.addColorStop(1, '#7fd8ff');
      fillStroke(ctx, g, 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.2;
      for (var i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(46 + i * 1.5, ty - 2 - i * 7); ctx.lineTo(54 - i * 1.5, ty - 5 - i * 7); ctx.stroke(); }
    } else if (t === 'ring') {
      ctx.beginPath(); ctx.ellipse(50, 64, 42, 10, -0.18, 0, Math.PI); ctx.lineWidth = 7; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = '#ffd86b'; ctx.stroke();
    }
  }

  function drawPattern(ctx, L, sh, c1, c2) {
    var p = L.pattern, i, dark = shade(c1, -25), light = shade(c1, 45);
    var onDark = lum(c1) < 0.35;
    var mark = onDark ? rgba(light, 0.55) : rgba(dark, 0.35);
    // called inside the body clip (see paint); lines stay bold at small sizes
    if (p === 'spots') { [[36, sh.top + 12, 5], [64, sh.top + 18, 4], [32, sh.bottom - 16, 4], [66, sh.bottom - 12, 5.5], [56, sh.bottom - 4, 3]].forEach(function (s) { circle(ctx, s[0], s[1], s[2]); ctx.fillStyle = mark; ctx.fill(); }); }
    else if (p === 'stripes') { ctx.strokeStyle = mark; ctx.lineWidth = 3.4; for (i = sh.top + 8; i < 100; i += 9) { ctx.beginPath(); ctx.moveTo(10, i); ctx.quadraticCurveTo(50, i + 4, 90, i); ctx.stroke(); } }
    else if (p === 'stars') { [[34, sh.top + 12], [66, sh.top + 20], [30, sh.bottom - 14], [70, sh.bottom - 18], [50, sh.bottom - 6]].forEach(function (s) { star(ctx, s[0], s[1], 3.2); ctx.fillStyle = 'rgba(255,240,170,0.9)'; ctx.fill(); }); }
    else if (p === 'bricks') { ctx.strokeStyle = onDark ? rgba(light, 0.5) : rgba(dark, 0.5); ctx.lineWidth = pw(1.4); for (var row = 0, y = sh.top; y < 100; y += 8, row++) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(100, y); ctx.stroke(); for (var x = (row % 2) * 8; x < 100; x += 16) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 8); ctx.stroke(); } } }
    else if (p === 'swirl') { ctx.strokeStyle = mark; ctx.lineWidth = 2.4; ctx.beginPath(); for (i = 0; i < 60; i++) { var a = i * 0.32, r = i * 0.35; var px = 50 + Math.cos(a) * r, py = sh.faceY + 20 + Math.sin(a) * r * 0.8; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); } ctx.stroke(); }
    else if (p === 'dots') { ctx.fillStyle = onDark ? rgba(light, 0.6) : 'rgba(255,255,255,0.55)'; for (i = 0; i < 18; i++) { circle(ctx, 22 + (i * 37) % 58, sh.top + 6 + (i * 23) % (sh.bottom - sh.top), 1.8); ctx.fill(); } }
    else if (p === 'zigzag') { ctx.strokeStyle = mark; ctx.lineWidth = 3; ctx.beginPath(); var zy = sh.faceY + 22; ctx.moveTo(10, zy); for (i = 0; i < 12; i++) ctx.lineTo(14 + i * 7, zy + (i % 2 ? -5 : 5)); ctx.stroke(); }
    else if (p === 'hearts') { [[34, sh.top + 14], [66, sh.top + 18], [36, sh.bottom - 10], [64, sh.bottom - 12]].forEach(function (s) { heart(ctx, s[0], s[1], 4); ctx.fillStyle = '#ff8ad8'; ctx.fill(); }); }
    else if (p === 'cracks') { ctx.lineWidth = 2.4; ctx.strokeStyle = '#ffd23f'; ctx.shadowColor = '#ff7a1a'; ctx.shadowBlur = 4 * R.k; [[30, sh.top + 10, 1], [62, sh.bottom - 22, -1]].forEach(function (c) { ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(c[0] + 6, c[1] + 6); ctx.lineTo(c[0] + 2, c[1] + 12); ctx.lineTo(c[0] + 9, c[1] + 18); ctx.stroke(); }); ctx.shadowBlur = 0; }
    else if (p === 'scales') { ctx.strokeStyle = mark; ctx.lineWidth = pw(1.6); for (var sy = sh.faceY + 14, r2 = 0; sy < 100; sy += 7, r2++) for (var sx = (r2 % 2) * 5; sx < 100; sx += 10) { ctx.beginPath(); ctx.arc(sx, sy, 5, 0, Math.PI); ctx.stroke(); } }
    else if (p === 'notes') { note(ctx, 36, sh.bottom - 12, 3.4, onDark ? '#ffffff' : rgba(dark, 0.55)); note(ctx, 62, sh.bottom - 16, 3, onDark ? '#ffffff' : rgba(dark, 0.55)); }
    // soft belly (the old flat shine is replaced by the vinyl specular in paint)
    ctx.beginPath(); ctx.ellipse(50, sh.bottom - 6, sh.rx * 0.7, 12, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fill();
  }

  /* ---------- eyes: lid shade, iris, catchlights from the key light ---------- */
  function sclera(ctx, x, y, r) {
    circle(ctx, x, y, r);
    var g = ctx.createLinearGradient(0, y - r, 0, y + r);
    g.addColorStop(0, '#E6E0F5'); g.addColorStop(0.3, '#E6E0F5'); g.addColorStop(0.44, '#FFFFFF'); g.addColorStop(1, '#FFFFFF');
    ctx.fillStyle = g; ctx.fill(); stroke(ctx, 2, INK);
  }
  function glints(ctx, x, y, pr, ox, oy, r2) {
    // main catchlight upper-left (always), second lower-right (not at small sizes)
    circle(ctx, x - pr * (ox || 0.34), y - pr * (oy || 0.36), pr * 0.42); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    if (R.small) return;
    circle(ctx, x + pr * 0.4, y + pr * 0.38, r2 || pr * 0.18); ctx.fillStyle = wht(0.8); ctx.fill();
    if (R.big && pr >= 4.5) { // faint window reflection in big eyes
      ctx.beginPath(); ctx.arc(x, y, pr * 0.72, Math.PI * 0.62, Math.PI * 0.88);
      ctx.lineWidth = pr * 0.12; ctx.lineCap = 'round'; ctx.strokeStyle = wht(0.45); ctx.stroke();
    }
  }
  function pupil(ctx, x, y, pr, c2, iris) {
    circle(ctx, x, y, pr);
    if (iris && c2) {
      var g = ctx.createRadialGradient(x, y, 0, x, y, pr);
      g.addColorStop(0, INK); g.addColorStop(0.48, INK); g.addColorStop(1, shade(c2, -20));
      ctx.fillStyle = g; ctx.fill();
      if (!R.small) { ctx.lineWidth = 0.6; ctx.strokeStyle = INK; ctx.stroke(); }
    } else { ctx.fillStyle = INK; ctx.fill(); }
    glints(ctx, x, y, pr);
  }
  function eye(ctx, x, y, r, pr, c2, iris) { sclera(ctx, x, y, r); pupil(ctx, x, y + r * 0.12, pr, c2, iris); }
  function blush(ctx, x, y) {
    ctx.drawImage(radial('blush', 32, [[0, [255, 110, 150], 0.5], [1, [255, 110, 150], 0]]), x - 6.2, y - 3.72, 12.4, 7.44);
  }
  function drawFace(ctx, L, sh, c1, c2) {
    var fy = sh.faceY, fw = sh.faceW, e = L.eyes;
    [-1, 1].forEach(function (d) { blush(ctx, 50 + d * (fw + 7), fy + 8); });
    if (e === 'round') { eye(ctx, 50 - fw, fy, 6.5, 3.6, c2, true); eye(ctx, 50 + fw, fy, 6.5, 3.6, c2, true); }
    else if (e === 'big') { eye(ctx, 50 - fw, fy, 8.5, 5, c2, true); eye(ctx, 50 + fw, fy, 8.5, 5, c2, true); }
    else if (e === 'sparkle') {
      [-1, 1].forEach(function (d) {
        var x = 50 + d * fw, y = fy + 0.8;
        sclera(ctx, x, fy, 8);
        circle(ctx, x, y, 5.8);
        var g = ctx.createRadialGradient(x, y, 0, x, y, 5.8);
        g.addColorStop(0, INK); g.addColorStop(0.4, '#3a2470'); g.addColorStop(1, shade(c2, -20));
        ctx.fillStyle = g; ctx.fill();
        circle(ctx, x - 2, fy - 1.8, 2.2); ctx.fillStyle = '#fff'; ctx.fill();
        circle(ctx, x + 2, fy + 2.6, 1.1); ctx.fill();
        if (R.big) { ctx.beginPath(); ctx.arc(x, y, 4.2, Math.PI * 0.62, Math.PI * 0.88); ctx.lineWidth = 0.7; ctx.lineCap = 'round'; ctx.strokeStyle = wht(0.45); ctx.stroke(); }
      });
    } else if (e === 'sleepy') {
      [-1, 1].forEach(function (d) {
        sclera(ctx, 50 + d * fw, fy, 6);
        circle(ctx, 50 + d * fw, fy + 2, 3.4); ctx.fillStyle = INK; ctx.fill();
        circle(ctx, 50 + d * fw - 1.2, fy + 1.4, 1.2); ctx.fillStyle = '#fff'; ctx.fill();
        ctx.beginPath(); ctx.arc(50 + d * fw, fy, 6, Math.PI, 0); ctx.closePath(); ctx.fillStyle = shade(c1, -12); ctx.fill(); stroke(ctx, 2, INK);
      });
    } else if (e === 'wink') {
      eye(ctx, 50 - fw, fy, 6.8, 3.8, c2, true);
      ctx.beginPath(); ctx.moveTo(50 + fw - 5, fy + 1); ctx.quadraticCurveTo(50 + fw, fy - 5, 50 + fw + 5, fy + 1); stroke(ctx, 2.6, INK);
    } else if (e === 'three') { eye(ctx, 50 - fw - 3, fy + 1, 5, 2.8); eye(ctx, 50, fy - 6, 5.5, 3); eye(ctx, 50 + fw + 3, fy + 1, 5, 2.8); }
    else if (e === 'one') { eye(ctx, 50, fy - 1, 10.5, 6, c2, true); }
    else if (e === 'shades') {
      ctx.beginPath(); roundRect(ctx, 50 - fw - 8, fy - 5, 15, 10, 4); roundRect(ctx, 50 + fw - 7, fy - 5, 15, 10, 4);
      var lg = ctx.createLinearGradient(0, fy - 5, 0, fy + 5); lg.addColorStop(0, '#3B2C6E'); lg.addColorStop(1, '#120C26');
      ctx.fillStyle = lg; ctx.fill(); stroke(ctx, 1.6, INK);
      ctx.beginPath(); ctx.moveTo(50 - fw + 7, fy - 2); ctx.lineTo(50 + fw - 7, fy - 2); stroke(ctx, 2, INK);
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.4; [-1, 1].forEach(function (d) { ctx.beginPath(); ctx.moveTo(50 + d * fw - 4, fy - 2); ctx.lineTo(50 + d * fw - 1, fy - 3.5); ctx.stroke(); });
    } else if (e === 'happy') {
      [-1, 1].forEach(function (d) { ctx.beginPath(); ctx.moveTo(50 + d * fw - 5, fy + 2); ctx.quadraticCurveTo(50 + d * fw, fy - 6, 50 + d * fw + 5, fy + 2); stroke(ctx, 2.8, INK); });
    } else if (e === 'dot') {
      [-1, 1].forEach(function (d) { ctx.beginPath(); ctx.ellipse(50 + d * fw, fy, 3, 4, 0, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill(); circle(ctx, 50 + d * fw - 1, fy - 1.5, 1); ctx.fillStyle = '#fff'; ctx.fill(); });
    }
    var my = fy + 12, m = L.mouth;
    if (m === 'smile') { ctx.beginPath(); ctx.arc(50, my - 4, 6, 0.2 * Math.PI, 0.8 * Math.PI); stroke(ctx, 2.4, INK); }
    else if (m === 'grin' || m === 'teeth') {
      ctx.beginPath(); ctx.moveTo(41, my - 2); ctx.quadraticCurveTo(50, my - 0.5, 59, my - 2); ctx.quadraticCurveTo(57, my + 9, 50, my + 9); ctx.quadraticCurveTo(43, my + 9, 41, my - 2);
      fillStroke(ctx, '#5a1f3a', 2, INK);
      if (m === 'grin') { ctx.beginPath(); ctx.ellipse(50, my + 6, 4.5, 2.4, 0, 0, Math.PI * 2); ctx.fillStyle = '#ff7a9a'; ctx.fill(); }
      else { ctx.fillStyle = '#fff'; for (var t = 0; t < 4; t++) ctx.fillRect(43 + t * 3.6, my - 1.2, 2.8, 3.2); }
    } else if (m === 'open') {
      ctx.beginPath(); ctx.ellipse(50, my + 2, 5, 6, 0, 0, Math.PI * 2); fillStroke(ctx, '#5a1f3a', 2, INK);
      ctx.beginPath(); ctx.ellipse(50, my + 5, 3, 2, 0, 0, Math.PI * 2); ctx.fillStyle = '#ff7a9a'; ctx.fill();
    } else if (m === 'tongue') {
      ctx.beginPath(); ctx.ellipse(52, my + 3, 3.4, 4.4, 0, 0, Math.PI * 2); fillStroke(ctx, '#ff7a9a', 1.8, INK);
      ctx.beginPath(); ctx.arc(50, my - 4, 6, 0.15 * Math.PI, 0.85 * Math.PI); stroke(ctx, 2.4, INK);
    } else if (m === 'fang') {
      ctx.beginPath(); ctx.arc(50, my - 4, 6, 0.2 * Math.PI, 0.8 * Math.PI); stroke(ctx, 2.4, INK);
      ctx.beginPath(); ctx.moveTo(51, my + 1.2); ctx.lineTo(53, my + 5); ctx.lineTo(55, my + 0.4); ctx.closePath(); fillStroke(ctx, '#fff', 1.2, INK);
    } else if (m === 'cat') {
      ctx.beginPath(); ctx.arc(46.5, my - 1, 3.5, 0, Math.PI); ctx.arc(53.5, my - 1, 3.5, Math.PI, 0, true); stroke(ctx, 2.2, INK);
    } else if (m === 'flat') { ctx.beginPath(); ctx.moveTo(45, my); ctx.quadraticCurveTo(50, my + 1.5, 55, my); stroke(ctx, 2.4, INK); }
    else if (m === 'beak') { ctx.beginPath(); ctx.moveTo(44, my - 4); ctx.lineTo(56, my - 4); ctx.lineTo(50, my + 5); ctx.closePath(); fillStroke(ctx, '#ffa53a', 2, INK); }
    else if (m === 'o') { circle(ctx, 50, my + 1, 3.4); fillStroke(ctx, '#5a1f3a', 2, INK); }
  }

  /* ---------- hats & accessories (shop items) ---------- */
  function drawHat(ctx, id, sh) {
    var ty = sh.top + 3;
    if (id === 'hat_party') {
      ctx.beginPath(); ctx.moveTo(40, ty); ctx.lineTo(50, ty - 24); ctx.lineTo(60, ty); ctx.closePath(); fillStroke(ctx, '#4aa8ff', 2);
      ctx.save(); ctx.clip(); ctx.strokeStyle = '#ffe14a'; ctx.lineWidth = 3; for (var i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(38, ty - 4 - i * 7); ctx.lineTo(62, ty - 8 - i * 7); ctx.stroke(); } ctx.restore();
      circle(ctx, 50, ty - 24, 3.4); fillStroke(ctx, '#ff5ac8', 1.6);
    } else if (id === 'hat_top') {
      ctx.beginPath(); ctx.ellipse(50, ty, 17, 4, 0, 0, Math.PI * 2); fillStroke(ctx, '#2b2b3a', 2);
      ctx.beginPath(); roundRect(ctx, 39, ty - 20, 22, 20, 3); fillStroke(ctx, '#2b2b3a', 2);
      ctx.fillStyle = '#e8453a'; ctx.fillRect(39.5, ty - 7, 21, 4);
    } else if (id === 'hat_crown') {
      ctx.beginPath(); ctx.moveTo(37, ty + 1); ctx.lineTo(36, ty - 15); ctx.lineTo(43, ty - 7); ctx.lineTo(50, ty - 19); ctx.lineTo(57, ty - 7); ctx.lineTo(64, ty - 15); ctx.lineTo(63, ty + 1); ctx.closePath();
      fillStroke(ctx, '#ffc21a', 2); [[43, ty - 3, '#4aa8ff'], [50, ty - 4, '#e8233a'], [57, ty - 3, '#5fd36a']].forEach(function (g) { circle(ctx, g[0], g[1], 2); ctx.fillStyle = g[2]; ctx.fill(); });
    } else if (id === 'hat_beanie') {
      ctx.beginPath(); ctx.arc(50, ty + 2, 17, Math.PI, 0); ctx.closePath(); fillStroke(ctx, '#ff6b6b', 2);
      ctx.beginPath(); roundRect(ctx, 32, ty - 1, 36, 6, 3); fillStroke(ctx, '#ffd1ea', 2);
      circle(ctx, 50, ty - 15, 4); fillStroke(ctx, '#ffffff', 1.8);
    } else if (id === 'hat_chef') {
      ctx.beginPath(); roundRect(ctx, 40, ty - 8, 20, 9, 2); fillStroke(ctx, '#ffffff', 2);
      [[42, ty - 12, 7], [50, ty - 16, 8], [58, ty - 12, 7]].forEach(function (p) { circle(ctx, p[0], p[1], p[2]); fillStroke(ctx, '#ffffff', 2); });
      ctx.fillStyle = '#ffffff'; ctx.fillRect(41.5, ty - 12, 17, 7);
    } else if (id === 'hat_wizard') {
      ctx.beginPath(); ctx.ellipse(50, ty, 19, 4, 0, 0, Math.PI * 2); fillStroke(ctx, '#5a3bbd', 2);
      ctx.beginPath(); ctx.moveTo(38, ty - 1); ctx.quadraticCurveTo(46, ty - 16, 58, ty - 30); ctx.quadraticCurveTo(57, ty - 14, 62, ty - 1); ctx.closePath(); fillStroke(ctx, '#5a3bbd', 2);
      star(ctx, 50, ty - 9, 3.4); ctx.fillStyle = '#ffe14a'; ctx.fill(); star(ctx, 54, ty - 19, 2.2); ctx.fill();
    } else if (id === 'hat_flower') {
      for (var p = 0; p < 6; p++) { var a = p * Math.PI / 3; circle(ctx, 62 + Math.cos(a) * 5, ty + Math.sin(a) * 5, 4); fillStroke(ctx, '#ffffff', 1.4); }
      circle(ctx, 62, ty, 3.4); fillStroke(ctx, '#ffd23f', 1.4);
    } else if (id === 'hat_headphones') {
      ctx.beginPath(); ctx.arc(50, sh.faceY, sh.rx + 3, Math.PI * 1.08, Math.PI * 1.92); ctx.lineWidth = 6; ctx.strokeStyle = OL; ctx.stroke(); ctx.lineWidth = 3.5; ctx.strokeStyle = '#ff5ac8'; ctx.stroke();
      [-1, 1].forEach(function (d) { ctx.beginPath(); roundRect(ctx, 50 + d * (sh.rx + 1) - 5, sh.faceY - 9, 10, 14, 4); fillStroke(ctx, '#2b2b3a', 2); });
    } else if (id === 'hat_bow') {
      [-1, 1].forEach(function (d) { ctx.beginPath(); ctx.moveTo(58, ty + 2); ctx.lineTo(58 + d * 11, ty - 5); ctx.lineTo(58 + d * 11, ty + 9); ctx.closePath(); fillStroke(ctx, '#ff4fa3', 2); });
      circle(ctx, 58, ty + 2, 3.4); fillStroke(ctx, '#ff8ad8', 1.6);
    }
  }
  function drawAcc(ctx, id, sh) {
    var fy = sh.faceY, fw = sh.faceW;
    if (id === 'acc_glasses') {
      [-1, 1].forEach(function (d) { circle(ctx, 50 + d * fw, fy, 7.5); ctx.fillStyle = 'rgba(160,220,255,0.25)'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = '#ff4fa3'; ctx.stroke(); });
      ctx.beginPath(); ctx.moveTo(50 - fw + 7.5, fy); ctx.lineTo(50 + fw - 7.5, fy); ctx.stroke();
    } else if (id === 'acc_mustache') {
      ctx.beginPath(); ctx.moveTo(50, fy + 8); ctx.bezierCurveTo(46, fy + 5, 40, fy + 6, 38, fy + 11); ctx.bezierCurveTo(42, fy + 10, 46, fy + 11, 50, fy + 9);
      ctx.bezierCurveTo(54, fy + 11, 58, fy + 10, 62, fy + 11); ctx.bezierCurveTo(60, fy + 6, 54, fy + 5, 50, fy + 8); fillStroke(ctx, '#5a3a22', 1.4);
    } else if (id === 'acc_bowtie') {
      var by = Math.min(sh.bottom - 8, fy + 24);
      [-1, 1].forEach(function (d) { ctx.beginPath(); ctx.moveTo(50, by); ctx.lineTo(50 + d * 10, by - 6); ctx.lineTo(50 + d * 10, by + 6); ctx.closePath(); fillStroke(ctx, '#e8233a', 2); });
      circle(ctx, 50, by, 2.8); fillStroke(ctx, '#ff6b6b', 1.4);
    } else if (id === 'acc_monocle') {
      circle(ctx, 50 + fw, fy, 8); ctx.lineWidth = 2.4; ctx.strokeStyle = '#ffc21a'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(50 + fw + 6, fy + 5); ctx.quadraticCurveTo(50 + fw + 10, fy + 16, 50 + fw + 4, fy + 22); ctx.lineWidth = 1; ctx.stroke();
    } else if (id === 'acc_scarf') {
      var sy = Math.min(sh.bottom - 10, fy + 19);
      ctx.beginPath(); roundRect(ctx, 50 - sh.rx * 0.8, sy - 3, sh.rx * 1.6, 7, 3.5); fillStroke(ctx, '#4fc45a', 2);
      ctx.beginPath(); roundRect(ctx, 56, sy, 7, 15, 3); fillStroke(ctx, '#4fc45a', 2);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(57, sy + 5, 5, 2); ctx.fillRect(57, sy + 9, 5, 2);
    } else if (id === 'acc_starshades') {
      [-1, 1].forEach(function (d) { star(ctx, 50 + d * fw, fy, 9, 5, 0.5); ctx.fillStyle = '#ffd23f'; ctx.fill(); stroke(ctx, 1.6); star(ctx, 50 + d * fw, fy, 5, 5, 0.5); ctx.fillStyle = '#2b1d3a'; ctx.fill(); });
    }
  }

  /* ---------- vinyl-toy paint (design/ART-DIRECTION.md section 5) ---------- */
  var BACK_SIDES = { wings: 1, bird: 1, fins: 1, tail: 1, tentacles: 1, feet: 1 };
  var BACK_TOPS = { ears: 1, catears: 1, bunny: 1, antenna: 1, leaf: 1, sprout: 1, flower: 1, cherry: 1, flame: 1, spikes: 1, fin: 1, bolt: 1, clock: 1, petals: 1, ring: 1 };
  var FRONT_TOPS = { horns: 1, crown: 1, cap: 1, tuft: 1, halo: 1, unihorn: 1, ring: 1 };

  /* A reusable offscreen canvas, cleared, at least px x px. */
  function scratchCtx(name, px) {
    var c = scratch[name] || (scratch[name] = document.createElement('canvas'));
    if (c.width < px || c.height < px) { c.width = px; c.height = px; }
    var x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; noShadow(x);
    x.clearRect(0, 0, px, px);
    return x;
  }

  /* 1. Soft violet contact shadow under the feet. */
  function contactShadow(ctx, L, sh, alpha) {
    var rx = sh.rx * 0.85, y = sh.bottom + (L.side === 'feet' ? 5 : L.side === 'tentacles' ? 7 : 3);
    y = Math.min(y, 96);
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.drawImage(radial('contact', 64, [[0, [10, 4, 30], 0.45], [1, [10, 4, 30], 0]]), 50 - rx, y - 4, rx * 2, 8);
    ctx.restore();
  }

  /* Front parts and outfits: drawn on a layer, lit by the same key light
     (amt = shading strength; hats and accessories use .6), then placed with
     a soft ambient-occlusion shadow underneath (not at small sizes). */
  function layer(ctx, px, amt, fn) {
    if (R.flat) { fn(ctx); return; }   // silhouettes: shape only
    var x = scratchCtx('part', px), k = px / 100;
    x.setTransform(k, 0, 0, k, 0, 0);
    fn(x);
    x.globalCompositeOperation = 'source-atop';
    x.drawImage(linear100('lay' + amt, 25, 15, 75, 95, [[0, WH, 0.22 * amt], [0.4, WH, 0], [0.4, VI, 0], [1, VI, 0.38 * amt]]), 0, 0, 100, 100);
    x.globalCompositeOperation = 'source-over';
    ctx.save();
    if (!R.small) { ctx.shadowColor = vio(0.35); ctx.shadowBlur = 3 * k; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 1.5 * k; }
    ctx.drawImage(x.canvas, 0, 0, px, px, 0, 0, 100, 100);
    ctx.restore();
  }

  /* Paints one monster onto an EMPTY ctx that is already scaled to 100 units.
     px = device pixels of the picture, size = CSS pixels (for the size rules). */
  function paint(ctx, m, opts, px, size) {
    var L = m.look, sh = SHAPES[L.body] || SHAPES.round, c1 = L.c1, c2 = L.c2;
    var k = px / 100, prevR = R, prevOL = OL;
    R = { k: k, size: size, flat: !!opts.flat, small: size <= 64, big: size >= 160, wMul: (size <= 64 ? 3.0 : size >= 160 ? 2.2 : 2.6) / 2.6 };
    OL = mix(shade(c1, -60), INK, 0.5);   // 10. tinted outline, reads on dark backgrounds
    ctx.save();
    try {
      var top = sh.top, bot = sh.bottom, h = bot - top, rx = sh.rx;
      var hx = 50 - 0.42 * rx, hy = top + 0.24 * h;   // highlight point (key light upper-left)
      var behind = L.top === 'petals' || L.top === 'ring';
      var glowTop = L.top === 'flame' || L.top === 'bolt';   // emissive: not darkened
      var backSide = !!BACK_SIDES[L.side], backTop = !!BACK_TOPS[L.top];

      // 2. back parts, sitting in the body's shade
      if (behind) drawTopBack(ctx, L, sh, c1, c2);
      if (backSide) drawSideBack(ctx, L, sh, c1, c2);
      if (backTop && !behind && !glowTop) drawTopBack(ctx, L, sh, c1, c2);
      if (backSide || (backTop && !glowTop)) {
        ctx.globalCompositeOperation = 'source-atop';
        ctx.drawImage(linear100('back', 25, 20, 75, 95, [[0, VI, 0.06], [1, VI, 0.22]]), 0, 0, 100, 100);
        // 3. the body casts a soft shadow onto them (only where they are)
        bodyPath(ctx, L.body); ctx.fillStyle = c1;
        ctx.shadowColor = vio(0.35); ctx.shadowOffsetX = 1.5 * k; ctx.shadowOffsetY = 2.5 * k; ctx.shadowBlur = 4 * k;
        ctx.fill(); noShadow(ctx);
        ctx.globalCompositeOperation = 'source-over';
      }
      if (glowTop) drawTopBack(ctx, L, sh, c1, c2);
      // aura back and the contact shadow go behind everything drawn so far
      ctx.globalCompositeOperation = 'destination-over';
      if (!opts.noAuraBack) drawAuraBack(ctx, L, sh);
      if (!opts.noShadow) contactShadow(ctx, L, sh, 1);
      ctx.globalCompositeOperation = 'source-over';

      // 4. base fill
      bodyPath(ctx, L.body);
      ctx.save(); ctx.clip();
      bodyFill(ctx, c1, c2, top, h);
      // 5. pattern (below the light so it gets shaded too)
      drawPattern(ctx, L, sh, c1, c2);
      if (!opts.flat) {
        // 6. shading pass: soft light upper-left, violet shade lower-right
        // (sprite covers 2 x r1, so its stops are halved; outside r1 it stays at the edge shade)
        var r1 = 1.15 * Math.max(rx, 0.55 * h);
        ctx.drawImage(radial('shade', 160, [[0, WH, 0.20], [0.175, WH, 0], [0.175, VI, 0], [0.375, VI, 0.10], [0.5, VI, 0.34]]), hx - 2 * r1, hy - 2 * r1, 4 * r1, 4 * r1);
        if (L.body === 'gem') { // two flat facets
          ctx.beginPath(); ctx.moveTo(24, 46); ctx.lineTo(36, 52); ctx.lineTo(36, 70); ctx.lineTo(24, 74); ctx.closePath(); ctx.fillStyle = wht(0.12); ctx.fill();
          ctx.beginPath(); ctx.moveTo(76, 46); ctx.lineTo(64, 52); ctx.lineTo(64, 70); ctx.lineTo(76, 74); ctx.closePath(); ctx.fillStyle = vio(0.12); ctx.fill();
        }
        // 7. edge sheen (top-left Fresnel)
        bodyPath(ctx, L.body); ctx.lineWidth = 6; ctx.lineJoin = 'round';
        ctx.strokeStyle = smoothStyle(ctx, 'sheen', 20, 30, 60, 70, [[0, WH, 0.35], [0.5, WH, 0]]); ctx.stroke();
        // 8. rim light (bottom-right) in the element's glow color
        var el = MM.ELEMENTS && m.element && MM.ELEMENTS[m.element];
        var rim = el ? shade(shade(el.color, 25), 45) : '#CFF4FF';
        var rc = hexToRgb(rim);
        bodyPath(ctx, L.body); ctx.lineWidth = 4;
        ctx.strokeStyle = smoothStyle(ctx, 'rim' + rim, 30, 30, 75, 90, [[0, rc, 0], [0.55, rc, 0], [1, rc, 0.75]]); ctx.stroke();
        // 9. vinyl specular: soft oval + one sharp dot
        ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.6); ctx.scale(0.22 * rx, 0.13 * h);
        ctx.drawImage(radial('spec', 48, [[0, WH, 0.9], [0.45, WH, 0.45], [1, WH, 0]]), -1, -1, 2, 2); ctx.restore();
        circle(ctx, hx + 3, hy + 3, 1.6); ctx.fillStyle = wht(0.95); ctx.fill();
      }
      ctx.restore();
      bodyPath(ctx, L.body); stroke(ctx, 2.6);

      // 11. front parts with soft AO
      if (L.side === 'arms' || FRONT_TOPS[L.top]) layer(ctx, px, 1, function (x) { drawArms(x, L, sh, c1, c2); drawTopFront(x, L, sh, c1, c2); });
      // 12. face
      if (!opts.flat) drawFace(ctx, L, sh, c1, c2);
      var outfit = opts.outfit || {};
      if (outfit.acc || outfit.hat) layer(ctx, px, 0.6, function (x) { if (outfit.acc) drawAcc(x, outfit.acc, sh); if (outfit.hat) drawHat(x, outfit.hat, sh); });
      // 13. aura front
      drawAuraFront(ctx, L, sh);
    } finally {
      ctx.restore(); R = prevR; OL = prevOL;
    }
  }

  /* ---------- public API ---------- */
  /* Draw a monster into any ctx in its current 100 x 100 unit space.
     Painted on a private layer first, so the caller's picture is never touched.
     opts: outfit, noShadow (floating/drag/flyers), size (CSS px, for the size rules). */
  function draw(ctx, m, opts) {
    opts = opts || {};
    var t = ctx.getTransform ? ctx.getTransform() : null;
    var k = t ? Math.max(Math.sqrt(t.a * t.a + t.b * t.b), Math.sqrt(t.c * t.c + t.d * t.d)) : 1;
    var px = Math.max(1, Math.min(2048, Math.ceil(100 * k)));
    var size = opts.size || px / Math.min(2, window.devicePixelRatio || 1);
    var lc = scratchCtx('draw', px);
    lc.setTransform(px / 100, 0, 0, px / 100, 0, 0);
    paint(lc, m, opts, px, size);
    ctx.drawImage(lc.canvas, 0, 0, px, px, 0, 0, 100, 100);
  }

  /* Make a canvas with the monster drawn at `size` CSS pixels. */
  function canvas(m, size, opts) {
    opts = opts || {};
    var scale = opts.scale || Math.min(2, window.devicePixelRatio || 1);
    var px = Math.round(size * scale);
    var c = document.createElement('canvas');
    c.width = px; c.height = px;
    var ctx = c.getContext('2d');
    ctx.scale(px / 100, px / 100);
    if (!opts.silhouette) { paint(ctx, m, opts, px, size); return c; }
    // Lit silhouette: violet shape, top-left rim like a mystery object lit from behind.
    paint(ctx, m, { outfit: opts.outfit, noShadow: true, noAuraBack: true, flat: true }, px, size);
    var k = px / 100;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    var fill = opts.silhouetteColor;
    if (fill) { ctx.fillStyle = fill; ctx.fillRect(0, 0, px, px); }
    else ctx.drawImage(sprite('silfill', 1, 100, function (u, v) { var t = Math.max(0, Math.min(1, (v * 100 - 15) / 80)); return [58 + (35 - 58) * t, 46 + (26 - 46) * t, 120 + (82 - 120) * t, 1]; }), 0, 0, 1, 100, 0, 0, px, px);
    ctx.globalCompositeOperation = 'source-over';
    var rimc = scratchCtx('rim', px);
    rimc.drawImage(c, 0, 0);
    rimc.globalCompositeOperation = 'destination-out'; rimc.drawImage(c, 2 * k, 2 * k);
    rimc.globalCompositeOperation = 'source-in'; rimc.fillStyle = 'rgba(169,139,255,0.7)'; rimc.fillRect(0, 0, px, px);
    rimc.globalCompositeOperation = 'source-over';
    ctx.drawImage(rimc.canvas, 0, 0, px, px, 0, 0, px, px);
    if (!opts.noShadow) {
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.globalCompositeOperation = 'destination-over';
      contactShadow(ctx, m.look, SHAPES[m.look.body] || SHAPES.round, 0.5);
      ctx.globalCompositeOperation = 'source-over';
    }
    return c;
  }

  function outfitFor(id) {
    var o = MM.state && MM.state.outfits && MM.state.outfits[id];
    return o || {};
  }

  /* Cached image URL for a monster id. opts: silhouette, outfit, plain, noShadow. */
  function url(id, size, opts) {
    opts = opts || {};
    var m = MM.MONSTERS[id];
    if (!m) return '';
    var outfit = opts.silhouette || opts.plain ? {} : (opts.outfit || outfitFor(id));
    var key = CACHE_V + id + '|' + size + '|' + (opts.silhouette ? 'S' : '') + '|' + (outfit.hat || '') + '|' + (outfit.acc || '') + '|' + (opts.noShadow ? 'N' : '');
    if (!cache[key]) {
      try { cache[key] = canvas(m, size, { silhouette: opts.silhouette, outfit: outfit, noShadow: opts.noShadow }).toDataURL('image/png'); }
      catch (e) { cache[key] = ''; }
    }
    return cache[key];
  }

  /* An <img> of a monster, with good alt text for screen readers. */
  function img(id, size, opts) {
    opts = opts || {};
    var el = document.createElement('img');
    el.src = url(id, size, opts);
    el.width = size; el.height = size;
    el.draggable = false;
    el.alt = opts.silhouette ? 'Unknown monster' : (MM.MONSTERS[id] ? MM.MONSTERS[id].name : '');
    el.className = 'mon-img' + (opts.className ? ' ' + opts.className : '');
    return el;
  }

  function clearCache(id) {
    var pre = CACHE_V + id + '|';
    Object.keys(cache).forEach(function (k) { if (!id || k.indexOf(pre) === 0) delete cache[k]; });
  }

  return { draw: draw, canvas: canvas, url: url, img: img, clearCache: clearCache, shade: shade, SHAPES: SHAPES };
})();
