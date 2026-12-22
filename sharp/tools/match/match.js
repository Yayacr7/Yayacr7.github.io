/* Side hustle match (free). Six quick taps: what you enjoy, your free hours, inside or outside, who you know, money to
   start and how you feel about talking to new people. Fixed rules (no AI) pick the best of Sharp's 9 starter businesses
   (assets/biz.js), say why, work out the price and the weeks to a first goal, then open the First $100 Plan already set
   up for it. A match, not a promise. Answers stay on this device. Visitor text is never shown (there is none to type).
   window.SharpMatch.pick(answers, who) is the pure scoring, tested by dev/match.test.mjs. */
(function(){
"use strict";
var KEYS = ['lawn', 'pets', 'car', 'tutor', 'bake', 'tech', 'resell', 'sitter', 'social'];
var SLUG = { lawn: 'lawn-care', pets: 'dog-walking', car: 'car-washing', tutor: 'tutoring', bake: 'baking', tech: 'tech-help', resell: 'reselling', sitter: 'babysitting', social: 'social-media' };
// Each answer: [label, points for each business, the reason Rome gives when it helped that business]
var Q = [
  { id: 'like', q: 'What do you enjoy most?', a: [
    ['Animals', { pets: 7 }, 'You like animals.'],
    ['Young kids', { sitter: 7 }, 'You like looking after young kids.'],
    ['Schoolwork and reading', { tutor: 7 }, 'You like helping with schoolwork.'],
    ['Phones and tech', { tech: 7 }, 'You like phones and tech.'],
    ['Baking', { bake: 7 }, 'You like baking.'],
    ['Being outdoors', { lawn: 7 }, 'You like being outdoors.'],
    ['Cars', { car: 7 }, 'You like cars.'],
    ['Finding bargains', { resell: 7 }, 'You like finding bargains.'],
    ['Photos and posts', { social: 7 }, 'You like taking photos and making posts.']] },
  { id: 'hours', q: 'How many free hours do you have a week?', a: [
    ['1 to 2 hours', {}, '', 2], ['3 to 5 hours', {}, '', 4], ['6 to 10 hours', {}, '', 8], ['More than 10 hours', {}, '', 12]] },
  { id: 'where', q: 'Where would you rather work?', a: [
    ['Outside', { lawn: 2, car: 2, pets: 1 }, 'You\'d rather work outside.'],
    ['Inside', { tutor: 2, tech: 2, bake: 2, social: 1, sitter: 1 }, 'You\'d rather work inside.'],
    ['Either is fine', {}, '']] },
  { id: 'know', q: 'Who do you know nearby?', a: [
    ['Neighbours with yards, dogs or cars', { lawn: 2, pets: 2, car: 2 }, 'You know neighbours with yards, dogs or cars: your first customers.'],
    ['Families with young kids', { sitter: 2, tutor: 2 }, 'You know families with young kids: your first customers.'],
    ['Older neighbours or grandparents', { tech: 2, lawn: 1, bake: 1 }, 'You know older neighbours: they often want help and pay well for it.'],
    ['Small shops or cafés', { social: 2, bake: 1 }, 'You know small shops or cafés: they need help being seen.'],
    ['Not many people yet', { resell: 2, social: 1 }, 'This one doesn\'t need many people you know to get started.']] },
  { id: 'money', q: 'How much money could you spend to start?', a: [
    ['$0', { bake: -1, resell: -3 }, ''],
    ['Up to $20', { resell: -1 }, ''],
    ['More than $20', { resell: 1 }, 'You have a little money to buy your first things to sell.']] },
  { id: 'talk', q: 'Talking to new people is…', a: [
    ['Easy for me', { sitter: 1, tutor: 1, social: 1, tech: 1 }, 'Talking to people comes easily to you, and this job is mostly talking.'],
    ['Okay, but I\'d rather my work did the talking', { lawn: 1, car: 1, bake: 1, resell: 1, pets: 1 }, 'Your work does the talking here: people see the result.']] }
];
function biz(who){ return window.SharpBiz.all(who === 'adult' ? 'adult' : 'teen'); }
// answers: array of 6 answer indexes. Returns the ranked list [{key, score, why[], fits}] and the hours.
function pick(ans, who){
  var B = biz(who), hours = Q[1].a[ans[1]][3], rows = KEYS.map(function(k){
    var sc = 0, why = [];
    Q.forEach(function(q, qi){ var a = q.a[ans[qi]]; if(!a) return; var p = a[1][k] || 0; sc += p; if(p > 0 && a[2]) why.push(a[2]); });
    var fits = B[k].hrs <= hours;
    return { key: k, score: fits ? sc : sc - 100, why: why, fits: fits, perHour: (B[k].price - B[k].cost) / B[k].hrs };
  });
  rows.sort(function(a, b){ return b.score - a.score || b.perHour - a.perHour; });
  var liked = KEYS.filter(function(k){ return (Q[0].a[ans[0]][1][k] || 0) > 0; })[0];
  var lr = rows.filter(function(r){ return r.key === liked; })[0];
  return { rows: rows, hours: hours, liked: liked, tooLong: lr && !lr.fits ? liked : '', noMoney: lr && lr.fits && rows[0].key !== liked ? liked : '' };
}
// The maths for one business: jobs a week in your hours, money a week, weeks to the goal. Estimates.
function maths(k, hours, who){
  var b = biz(who)[k], perWeek = Math.floor(hours / b.hrs + 1e-9), profit = b.price - b.cost, goal = who === 'adult' ? 500 : 100;
  return { b: b, perWeek: perWeek, week: perWeek * b.price, profit: profit, goal: goal, weeks: perWeek > 0 && profit > 0 ? Math.ceil(goal / (profit * perWeek)) : Infinity };
}
window.SharpMatch = { Q: Q, KEYS: KEYS, SLUG: SLUG, pick: pick, maths: maths };

/* ---------- The page ---------- */
var root = document.getElementById('mt'); if(!root) return;
var WHO = window.SharpWho ? window.SharpWho.get() : '';
var ans = [], at = 0, R = null, KEY = 'sharp-match';   // answers are kept on this device, so your match is here when you come back
function keep(){ try{ localStorage.setItem(KEY, JSON.stringify(ans)); }catch(e){} }
try{ var old = JSON.parse(localStorage.getItem(KEY) || '[]'); if(Array.isArray(old)) for(var oi = 0; oi < Q.length && oi < old.length && Q[oi].a[old[oi]] && typeof old[oi] === 'number'; oi++) ans.push(old[oi]); at = ans.length; }catch(e){}
function $(id){ return document.getElementById(id); }
function el(tag, cls, text, parent){ var e = document.createElement(tag); if(cls) e.className = cls; if(text != null) e.textContent = text; if(parent) parent.appendChild(e); return e; }
function money(v){ return '$' + Math.round(v).toLocaleString(); }
function hrs(h){ return h < 1 ? Math.round(h * 60) + ' minutes' : h + (h === 1 ? ' hour' : ' hours'); }
function weeksText(w){ return w === 1 ? 'about 1 week' : 'about ' + w + ' weeks'; }

function ask(){
  var q = Q[at];
  $('mt-quiz').hidden = false; $('mt-out').hidden = true;
  $('mt-n').textContent = 'Question ' + (at + 1) + ' of ' + Q.length;
  $('mt-bar').style.width = Math.round(at / Q.length * 100) + '%';
  $('mt-h').textContent = q.q;
  var box = $('mt-opts'); box.textContent = ''; box.className = 'mt-opts' + (q.a.length > 5 ? ' many' : '');
  q.a.forEach(function(a, i){
    var b = el('button', 'mt-opt' + (ans[at] === i ? ' on' : ''), a[0], box); b.type = 'button';
    if(ans[at] === i) b.setAttribute('aria-pressed', 'true');
    b.addEventListener('click', function(){ ans[at] = i; ans.length = at + 1; at++; keep(); if(at < Q.length) ask(); else show(); if(at < Q.length) $('mt-h').focus(); });
  });
  $('mt-back').hidden = at === 0;
}
function show(quiet){
  R = pick(ans, WHO);
  var top = R.rows[0], m = maths(top.key, R.hours, WHO), b = m.b;
  $('mt-quiz').hidden = true; $('mt-out').hidden = false; $('mt-bar').style.width = '100%';
  $('mt-name').textContent = b.name;
  var why = $('mt-why'); why.textContent = '';
  top.why.slice(0, 3).forEach(function(t){ el('li', null, t, why); });
  el('li', null, 'It fits your time: about ' + hrs(b.hrs) + ' a job, and you have ' + Q[1].a[ans[1]][0].toLowerCase() + ' a week.', why);
  $('mt-long').hidden = !R.tooLong && !R.noMoney;
  if(R.tooLong){ var lb = biz(WHO)[R.tooLong]; $('mt-long').textContent = lb.name + ' takes about ' + hrs(lb.hrs) + ' a job, which is more than your free time, so Rome picked what fits. Find a few more hours and it\'s back on the table.'; }
  else if(R.noMoney){ var nb = biz(WHO)[R.noMoney]; $('mt-long').textContent = nb.name + ' needs about ' + money(nb.cost) + ' to start each job, and you said you have less, so Rome picked what you can start today. Earn that first with this, then try it.'; }
  $('mt-price').textContent = money(b.price);
  $('mt-range').textContent = 'Your price is ' + money(b.price) + ' for ' + b.job + '. Most people starting out charge ' + money(b.lo) + ' to ' + money(b.hi) + '.';
  $('mt-week').textContent = money(m.week);
  $('mt-weeks-l').textContent = 'Your first ' + money(m.goal);
  $('mt-weeks').textContent = isFinite(m.weeks) ? weeksText(m.weeks) : 'More hours';
  $('mt-maths').textContent = m.perWeek + (m.perWeek === 1 ? ' job' : ' jobs') + ' a week in your hours × ' + money(b.price) + ' = ' + money(m.week) + ' a week' + (b.cost ? ', before about ' + money(b.cost) + ' of costs a job' : '') + '. That\'s if you find the customers: an estimate, not a promise.';
  $('mt-who').textContent = b.who.charAt(0).toUpperCase() + b.who.slice(1) + '.';
  $('mt-say').textContent = 'Hi! I\'m starting a small ' + b.biz + ' business. For ' + money(b.price) + ' I\'ll ' + b.act + '. Could I help you this week?';
  $('mt-tip').textContent = b.tip;
  $('mt-go').href = '../first100/index.html?biz=' + top.key + '&hours=' + R.hours;
  $('mt-guide').href = '../../start/' + SLUG[top.key] + '/index.html';
  $('mt-guide').textContent = 'How to start ' + b.biz + ' →';
  var alt = $('mt-alt'); alt.textContent = '';
  R.rows.slice(1, 3).filter(function(r){ return r.fits; }).forEach(function(r){
    var x = maths(r.key, R.hours, WHO), li = el('li', 'card', null, alt);
    el('h3', null, x.b.name, li);
    el('p', null, money(x.b.price) + ' a job · your first ' + money(x.goal) + ' in ' + (isFinite(x.weeks) ? weeksText(x.weeks) : 'more weeks') + ' (estimate)', li);
    var a = el('a', 'btn ghost sm', 'Plan this one instead', li); a.href = '../first100/index.html?biz=' + r.key + '&hours=' + R.hours;
  });
  $('mt-alt-wrap').hidden = !alt.children.length;
  makeShare(b, m);
  if(!quiet) $('mt-head').focus();
}
$('mt-back').addEventListener('click', function(){ if(at > 0){ at--; ask(); $('mt-h').focus(); } });
$('mt-again').addEventListener('click', function(){ ans = []; at = 0; keep(); ask(); $('mt-h').focus(); });

/* ---------- Share my match: a picture drawn on this device, shared only when the visitor taps ---------- */
var SHARE = { file: null, url: '' };
function svgImg(src){
  return fetch(src).then(function(r){ return r.text(); }).then(function(t){
    return new Promise(function(res){ var i = new Image(); i.onload = function(){ res(i); }; i.onerror = function(){ res(null); };
      i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(t.replace('<svg ', '<svg width="256" height="256" ')); });
  }).catch(function(){ return null; });
}
function rr(x, l, t, w, h, r){ x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r); x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath(); }
function lines(x, text, maxW){ var out = [], line = ''; text.split(' ').forEach(function(w){ var t = line ? line + ' ' + w : w; if(x.measureText(t).width > maxW && line){ out.push(line); line = w; } else line = t; }); if(line) out.push(line); return out; }
function drawCard(x, img, b, m){
  var W = 1080, H = 1350, D = '"Bricolage Grotesque", sans-serif', F = 'Karla, sans-serif';
  x.fillStyle = '#0b0e1c'; x.fillRect(0, 0, W, H);
  [[140, 120, 680, 'rgba(16,175,205,.5)'], [980, 220, 600, 'rgba(59,130,246,.42)'], [520, 1340, 700, 'rgba(34,211,238,.28)']].forEach(function(g){
    var r = x.createRadialGradient(g[0], g[1], 0, g[0], g[1], g[2]); r.addColorStop(0, g[3]); r.addColorStop(1, 'rgba(11,14,28,0)'); x.fillStyle = r; x.fillRect(0, 0, W, H);
  });
  x.textBaseline = 'middle';
  if(img.icon) x.drawImage(img.icon, 80, 78, 76, 76);
  x.fillStyle = '#fff'; x.font = '800 50px ' + D; x.fillText('Sharp', 176, 118);
  x.textAlign = 'right'; x.fillStyle = '#c9cde0'; x.font = '800 30px ' + F; x.fillText('sharpbasics.com', W - 80, 118); x.textAlign = 'left';
  x.textBaseline = 'alphabetic';
  x.fillStyle = '#a5f3fc'; x.font = '800 34px ' + F; x.fillText('MY SIDE HUSTLE MATCH', 80, 290);
  var fs = 112; x.font = '800 ' + fs + 'px ' + D; var ls = lines(x, b.name, W - 160); if(ls.length > 2){ fs = 84; x.font = '800 ' + fs + 'px ' + D; ls = lines(x, b.name, W - 160); }
  var gr = x.createLinearGradient(80, 0, 900, 0); gr.addColorStop(0, '#22d3ee'); gr.addColorStop(1, '#ffd43b');
  var y = 410; ls.slice(0, 3).forEach(function(l){ x.fillStyle = gr; x.fillText(l, 80, y); y += fs * 1.02; });
  function card(t, label, big, bigCol, small){
    rr(x, 80, t, W - 160, 250, 34); x.fillStyle = 'rgba(255,255,255,.07)'; x.fill(); x.strokeStyle = 'rgba(255,255,255,.16)'; x.lineWidth = 2; x.stroke();
    x.fillStyle = '#ffe27a'; x.font = '800 30px ' + F; x.fillText(label.toUpperCase(), 124, t + 66);
    x.fillStyle = bigCol; x.font = '800 104px ' + D; x.shadowColor = bigCol; x.shadowBlur = 36; x.fillText(big, 120, t + 172); x.shadowBlur = 0;
    x.fillStyle = '#dfe3f3'; x.font = '700 32px ' + F; x.fillText(x.measureText(small).width > W - 260 ? 'a job' : small, 124, t + 222);
  }
  var t0 = y - 60;   // just under the last line of the name
  card(t0, 'My price', money(b.price), '#ffd43b', 'for ' + b.job);
  card(t0 + 274,'My first ' + money(m.goal), isFinite(m.weeks) ? weeksText(m.weeks) : 'More hours', '#67e8f9', 'in ' + Q[1].a[ans[1]][0].toLowerCase() + ' a week, if I find customers');
  if(img.rome) x.drawImage(img.rome, 80, 1176, 92, 92);
  x.fillStyle = '#fff'; x.font = '800 36px ' + F; x.fillText('Find yours in 30 seconds, free', 190, 1214);
  x.fillStyle = '#b9bfd8'; x.font = '700 28px ' + F; x.fillText('sharpbasics.com/tools/match · Estimates, not promises.', 190, 1258);
}
function makeShare(b, m){
  SHARE.file = null; SHARE.url = ''; $('mt-share-msg').textContent = '';
  var fonts = document.fonts ? Promise.all(['800 100px "Bricolage Grotesque"', '800 30px Karla', '700 30px Karla'].map(function(f){ return document.fonts.load(f); })).catch(function(){}) : Promise.resolve();
  Promise.all([fonts, svgImg('../../icon.svg'), svgImg('../../assets/rome.svg')]).then(function(r){
    var c = document.createElement('canvas'); c.width = 1080; c.height = 1350; var x = c.getContext('2d');
    drawCard(x, { icon: r[1], rome: r[2] }, b, m);
    var url; try{ url = c.toDataURL('image/jpeg', .9); }catch(err){ x.clearRect(0, 0, 1080, 1350); drawCard(x, {}, b, m); url = c.toDataURL('image/jpeg', .9); }
    var im = $('mt-share-img'); im.src = url; im.hidden = false; SHARE.url = url;
    c.toBlob(function(blob){ if(blob) SHARE.file = new File([blob], 'my-side-hustle.jpg', { type: 'image/jpeg' }); }, 'image/jpeg', .9);
  });
}
$('mt-sharebtn').addEventListener('click', function(){
  var msg = $('mt-share-msg'), link = 'https://sharpbasics.com/tools/match/', top = R && R.rows[0], b = top && biz(WHO)[top.key];
  if(!SHARE.url || !b){ msg.textContent = 'One second, your picture is still being made.'; return; }
  var text = 'My side hustle match on Sharp: ' + b.name + ', ' + money(b.price) + ' a job (an estimate, not a promise). Find yours free in 30 seconds:';
  if(SHARE.file && navigator.canShare && navigator.canShare({ files: [SHARE.file] })){
    navigator.share({ files: [SHARE.file], title: 'My side hustle match', text: text + ' ' + link }).then(function(){ msg.textContent = 'Shared. Nice!'; }).catch(function(){});
    return;
  }
  var a = document.createElement('a'); a.href = SHARE.url; a.download = 'my-side-hustle.jpg'; document.body.appendChild(a); a.click(); a.remove();
  msg.textContent = 'Saved as my-side-hustle.jpg. Post it anywhere, with sharpbasics.com/tools/match.';
});
if(at >= Q.length) show(true); else ask();
})();
