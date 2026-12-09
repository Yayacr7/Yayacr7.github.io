/* The 60-second demo's 3D money world (owner, 2026-12-09: "make the demo 3D and cinematic").
   A glowing floor with two rows of glass money columns that grow taller toward the horizon, drawn in 3D on a canvas
   behind the page. It opens with one 4-second camera shot (the camera glides in and rises while the columns grow),
   then holds still. After that it only moves when the visitor does something: the mouse (computers), scrolling,
   or going to the next step (a short push forward). Scrolling never redraws it: the canvas is drawn 18% taller than the
   screen and just slides up a little and fades (cheap on every device).
   Decoration only: no numbers, no claims, nothing loaded from other sites, nothing sent anywhere.
   "Reduce motion" = one still picture. Also tilts the glass preview card toward the mouse on computers. */
(function(){
'use strict';
var cv = document.querySelector('.dm-world'), x = cv && cv.getContext && cv.getContext('2d');
var mm = function(q){ return !!(window.matchMedia && matchMedia(q).matches); };
var reduce = mm('(prefers-reduced-motion: reduce)'), fine = mm('(hover:hover) and (pointer:fine)');

/* ---------- the glass preview card leans toward the mouse (computers only; touch screens keep its resting angle) ---------- */
var vis = document.querySelector('.dm-vis');
if(vis && fine && !reduce){
  vis.addEventListener('pointermove', function(e){
    var r = vis.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
    vis.classList.add('tilt');
    vis.style.setProperty('--ry', (px * 14).toFixed(2) + 'deg'); vis.style.setProperty('--rx', (-py * 10).toFixed(2) + 'deg');
    vis.style.setProperty('--gx', ((px + .5) * 100).toFixed(1) + '%'); vis.style.setProperty('--gy', ((py + .5) * 100).toFixed(1) + '%');
  });
  vis.addEventListener('pointerleave', function(){
    vis.classList.remove('tilt'); ['--ry', '--rx', '--gx', '--gy'].forEach(function(k){ vis.style.removeProperty(k); });
  });
}
if(!x) return;

/* ---------- the world: a floor grid and two rows of columns on each side of an open road to the horizon ---------- */
var COLS = [];
for(var k = 0; k < 14; k++){
  var z = 4 + k * 2.5, h = .6 + k * .48;
  COLS.push({ x: -2.7, z: z, h: h, k: k }, { x: 2.7, z: z, h: h, k: k });
  if(k % 2) COLS.push({ x: -5, z: z + 1.25, h: h * 1.3 + .4, k: k + .5 }, { x: 5, z: z + 1.25, h: h * 1.3 + .4, k: k + .5 });
}
var FAR = 44, CW = .7;   // how far you can see; column width and depth
var W = 0, H = 0, CH = 0, F = 0, DPR = 1;
var s = reduce ? 1 : 0, t0 = 0, SHOT = 4200;                 // the opening shot: 0 → 1
var camX = 0, aimX = 0, push = 0, aimPush = 0, running = false, SOFT = 1;

function size(){
  DPR = Math.min(window.devicePixelRatio || 1, fine ? 2 : 1.75);
  W = innerWidth; H = innerHeight; CH = Math.ceil(H * 1.18);   // extra height below, for sliding up as you scroll
  cv.width = Math.round(W * DPR); cv.height = Math.round(CH * DPR);
  F = Math.max(W, H * .8) * .62;   // focal length: the world fills wide screens and tall phones alike
  SOFT = W < 1000 ? .55 : 1;        // no empty sides on iPads and phones, so the columns stay faint behind the words
  draw(); place();
}
var clamp = function(v){ return v < 0 ? 0 : v > 1 ? 1 : v; };
var inOut = function(t){ return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
var out = function(t){ return 1 - Math.pow(1 - t, 3); };
function rgba(r, g, b, a){ return 'rgba(' + r + ',' + g + ',' + b + ',' + Math.max(0, Math.min(1, a)).toFixed(3) + ')'; }

function draw(){
  var e = inOut(s), camY = .55 + .75 * e, camZ = -7 * (1 - e) + push;
  var hy = H * (.66 - .08 * e);   // the horizon
  var P = function(X, Y, Z){ var d = Z - camZ; return [W / 2 + F * (X - camX) / d, hy + F * (camY - Y) / d]; };
  x.setTransform(DPR, 0, 0, DPR, 0, 0);
  x.clearRect(0, 0, W, CH);

  // The floor: darker toward you, a thin glow along the horizon (cyan and blue only: yellow glows turn olive on navy).
  var fl = x.createLinearGradient(0, hy, 0, CH);
  fl.addColorStop(0, 'rgba(6,12,28,0)'); fl.addColorStop(1, 'rgba(3,6,16,.62)');
  x.fillStyle = fl; x.fillRect(0, hy, W, CH - hy);
  var hz = x.createLinearGradient(0, hy - 60, 0, hy + 40);
  hz.addColorStop(0, 'rgba(34,211,238,0)'); hz.addColorStop(.6, 'rgba(34,211,238,.16)'); hz.addColorStop(.75, 'rgba(59,130,246,.12)'); hz.addColorStop(1, 'rgba(59,130,246,0)');
  x.fillStyle = hz; x.fillRect(0, hy - 60, W, 100);

  // Grid lines across the floor (they slide toward you as the camera moves) and lines running to the horizon.
  x.lineWidth = 1;
  for(var gz = Math.floor(camZ) + 1; gz < camZ + FAR; gz++){
    var d = gz - camZ; if(d < .35) continue;
    var y = hy + F * camY / d; if(y > CH + 2) continue;
    x.strokeStyle = rgba(34, 211, 238, .34 * Math.pow(1 - d / FAR, 2.2)); x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke();
  }
  for(var gx = -16; gx <= 16; gx += 1.45){
    var a = P(gx, 0, camZ + .4), b = P(gx, 0, camZ + FAR), gr = x.createLinearGradient(a[0], a[1], b[0], b[1]);
    gr.addColorStop(0, 'rgba(34,211,238,.3)'); gr.addColorStop(1, 'rgba(34,211,238,0)');
    x.strokeStyle = gr; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
  }

  // The columns, farthest first. Each grows out of the floor during the opening shot (a wave going away from you).
  var list = COLS.filter(function(c){ return c.z - CW / 2 - camZ > .5; }).sort(function(p, q){ return q.z - p.z; });
  list.forEach(function(c){
    var g = reduce ? 1 : out(clamp((s * 1.5 - c.k * .045) / .55)), h = c.h * g; if(h < .02) return;
    var d = c.z - camZ, fog = Math.pow(clamp(1 - d / FAR), 1.25) * SOFT, gold = c.k >= 11;
    var x0 = c.x - CW / 2, x1 = c.x + CW / 2, zf = c.z - CW / 2, zb = c.z + CW / 2;
    var A = P(x0, 0, zf), B = P(x1, 0, zf), C = P(x1, h, zf), D = P(x0, h, zf);
    // the floor reflection: the front face, upside down and fading
    var R1 = P(x0, -h * .7, zf), R2 = P(x1, -h * .7, zf), rf = x.createLinearGradient(0, A[1], 0, R1[1]);
    rf.addColorStop(0, rgba(34, 211, 238, .2 * fog)); rf.addColorStop(1, rgba(34, 211, 238, 0));
    x.fillStyle = rf; quad(A, B, R2, R1); x.fill();
    // the side that faces the road
    var sx = c.x > camX ? x0 : x1, S1 = P(sx, 0, zf), S2 = P(sx, 0, zb), S3 = P(sx, h, zb), S4 = P(sx, h, zf);
    x.fillStyle = rgba(8, 72, 102, .5 * fog); quad(S1, S2, S3, S4); x.fill();
    // the top, when the camera is above it
    if(h < camY){ var T1 = P(x0, h, zb), T2 = P(x1, h, zb); x.fillStyle = gold ? rgba(255, 212, 59, .5 * fog) : rgba(165, 243, 252, .35 * fog); quad(D, C, T2, T1); x.fill(); }
    // the front: glass, bright at the top
    var fr = x.createLinearGradient(0, D[1], 0, A[1]);
    fr.addColorStop(0, rgba(165, 243, 252, .36 * fog)); fr.addColorStop(.3, rgba(34, 211, 238, .16 * fog)); fr.addColorStop(1, rgba(14, 116, 144, .05 * fog));
    x.fillStyle = fr; quad(A, B, C, D); x.fill();
    x.strokeStyle = rgba(103, 232, 249, .6 * fog); x.lineWidth = 1; x.stroke();
    // a glowing cap: cyan, and gold on the tallest (the money at the end of the road)
    var cap = gold ? [255, 212, 59] : [165, 243, 252];
    x.lineCap = 'round';
    x.strokeStyle = rgba(cap[0], cap[1], cap[2], .22 * fog * g); x.lineWidth = 6; x.beginPath(); x.moveTo(D[0], D[1]); x.lineTo(C[0], C[1]); x.stroke();
    x.strokeStyle = rgba(cap[0], cap[1], cap[2], .95 * fog * g); x.lineWidth = 1.6; x.beginPath(); x.moveTo(D[0], D[1]); x.lineTo(C[0], C[1]); x.stroke();
  });

  // Soft dark edges, like a film frame, so the words on top always read.
  var vg = x.createRadialGradient(W / 2, H * .45, Math.min(W, H) * .3, W / 2, H * .45, Math.max(W, H) * .78);
  vg.addColorStop(0, 'rgba(5,8,18,0)'); vg.addColorStop(1, 'rgba(5,8,18,.55)');
  x.fillStyle = vg; x.fillRect(0, 0, W, CH);
}
// Scrolling: the world slides up slower than the page (depth) and fades, so headings further down always read.
// With "reduce motion" it only fades (no parallax).
function place(){
  var sy = window.scrollY || 0;
  cv.style.transform = reduce ? '' : 'translate3d(0,' + (-Math.min(sy, H) * .16).toFixed(1) + 'px,0)';
  cv.style.opacity = (1 - Math.min(1, sy / (H || 1)) * .65).toFixed(3);
}
function quad(a, b, c, d){ x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.lineTo(c[0], c[1]); x.lineTo(d[0], d[1]); x.closePath(); }

/* ---------- motion: only while something is changing, then the loop stops ---------- */
function frame(now){
  if(s < 1){ if(!t0) t0 = now; s = clamp((now - t0) / SHOT); }
  camX += (aimX - camX) * .07; push += (aimPush - push) * .06;
  draw();
  var busy = s < 1 || Math.abs(aimX - camX) > .002 || Math.abs(aimPush - push) > .002;
  if(busy) requestAnimationFrame(frame); else running = false;
}
function wake(){ if(reduce){ draw(); return; } if(!running){ running = true; requestAnimationFrame(frame); } }
function begin(){
  // If the full-screen intro video is open (only for people who turned it on), start the shot when it closes.
  if(document.querySelector('.sp-intro:not(.off)')){ setTimeout(begin, 400); return; }
  wake();
}
addEventListener('resize', size);
addEventListener('scroll', place, { passive: true });
if(fine && !reduce) addEventListener('pointermove', function(e){ aimX = (e.clientX / (W || 1) - .5) * .9; wake(); }, { passive: true });
// Going to the next step pushes the camera forward a little (demo.js calls this).
window.SharpWorld = { push: function(){ if(reduce || aimPush >= 6) return; aimPush += 2; wake(); } };
size();
begin();
})();
