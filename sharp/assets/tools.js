/* Sharp tools. Each tool starts only if its form is on the page.
   Rule: visitor-typed text is only ever inserted with textContent, never innerHTML. */
(function(){
"use strict";

/* ---------- shared ---------- */
function $(id){ return document.getElementById(id); }
function n(id){ var el = $(id); if(!el) return 0; var v = parseFloat(String(el.value).replace(/,/g, '')); return isFinite(v) ? v : 0; }
function pos(id){ return Math.max(0, n(id)); }
function money(v, d){ var neg = v < 0; v = Math.abs(v); return (neg ? '−$' : '$') + v.toLocaleString(undefined, { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); }
function pct(v, d){ return (isFinite(v) ? v.toFixed(d == null ? 1 : d) : '—') + '%'; }
function txt(id){ var el = $(id); return el ? el.value.trim() : ''; }
// Forms that only hold inputs (no send): pressing Enter or Go must do nothing. Done here, not with an inline
// onsubmit="return false", because the pages' security rules (CSP) block inline handlers.
[].forEach.call(document.querySelectorAll('form[data-nosubmit]'), function(f){ f.addEventListener('submit', function(e){ e.preventDefault(); }); });
function result(k, big, lines, verdict){
  // Numbers and fixed wording only; safe to build as HTML.
  return '<div class="k">' + k + '</div><div class="big">' + big + '</div>' +
    (lines && lines.length ? '<div class="lines">' + lines.map(function(l){ return '<div><span>' + l[0] + '</span>' + l[1] + '</div>'; }).join('') + '</div>' : '') +
    (verdict ? '<div class="verdict-line">' + verdict + '</div>' : '');
}
function wire(formId, fn){
  var f = $(formId); if(!f) return;
  // "change" fires again when you leave a box; skip it if nothing changed, so the chart isn't redrawn
  // under your finger and your next tap still lands.
  var key = function(){ return Array.prototype.map.call(f.elements, function(el){ return el.type === 'checkbox' || el.type === 'radio' ? el.checked : el.value; }).join('\u0001'); };
  var last = null, run = function(){ last = key(); fn(); };
  f.addEventListener('input', run); f.addEventListener('change', function(){ if(key() !== last) run(); });
  f.addEventListener('submit', function(e){ e.preventDefault(); });
  run();
}

/* contact email from config.js (legal pages); built with textContent only */
(function(){
  var e = (window.NP_CONFIG || {}).CONTACT_EMAIL;
  if(!e || !/^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i.test(e)) return;
  Array.prototype.forEach.call(document.querySelectorAll('[data-contact]'), function(el){
    var a = document.createElement('a'); a.href = 'mailto:' + e; a.textContent = e; el.textContent = ''; el.appendChild(a);
  });
})();

/* theme */
try{ var t = localStorage.getItem('np-theme'); if(t) document.documentElement.setAttribute('data-theme', t); }catch(e){}
var tb = $('themeBtn');
if(tb) tb.addEventListener('click', function(){
  var r = document.documentElement, dark = r.getAttribute('data-theme') === 'dark' || (!r.getAttribute('data-theme') && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  r.setAttribute('data-theme', dark ? 'light' : 'dark');
  try{ localStorage.setItem('np-theme', dark ? 'light' : 'dark'); }catch(e){}
});

/* ================= MARKETING ================= */
wire('f-roas', function(){
  var spend = pos('roas-spend'), sales = pos('roas-sales'), price = pos('roas-price'), cost = pos('roas-cost');
  var rev = sales * price, roas = spend > 0 ? rev / spend : 0, profit = sales * (price - cost) - spend;
  var per = price - cost, be = per > 0 ? price / per : Infinity, cpa = sales > 0 ? spend / sales : 0;
  var v = per <= 0 ? '<b>Each sale loses money</b> before ads even start. Fix price or cost first.'
    : profit >= 0 ? '<b>These ads make money.</b> You earn ' + money(profit) + ' after the ad bill. Test spending a little more and watch whether ROAS holds.'
    : '<b>These ads lose ' + money(-profit) + '.</b> You need a ROAS of at least ' + be.toFixed(2) + ' to break even. Improve the ad, the landing page, or the price.';
  $('roas-out').innerHTML = result('Return on ad spend (ROAS)', roas.toFixed(2) + '×', [
    ['Revenue from ads', money(rev)], ['Profit after ads', money(profit)], ['Cost per sale', money(cpa, 2)], ['Break-even ROAS', isFinite(be) ? be.toFixed(2) + '×' : '—']
  ], v);
});

wire('f-cac', function(){
  var spend = pos('cac-spend'), cust = pos('cac-new'), arpu = pos('cac-rev'), margin = pos('cac-margin') / 100, life = pos('cac-life');
  var cac = cust > 0 ? spend / cust : 0, gp = arpu * margin, payback = gp > 0 ? cac / gp : Infinity, ltv = gp * life, ratio = cac > 0 ? ltv / cac : 0;
  var v = cust === 0 ? 'Enter how many new customers that spend brings in.'
    : ratio >= 3 ? '<b>Healthy.</b> Each customer is worth ' + ratio.toFixed(1) + '× what they cost to win. The common guideline is at least 3×.'
    : ratio >= 1 ? '<b>Thin.</b> Customers are worth ' + ratio.toFixed(1) + '× their cost, below the 3× guideline. Lower ad costs or keep customers longer before scaling.'
    : '<b>Losing money on every customer.</b> They cost more to win than they ever pay you. Don\'t scale this.';
  $('cac-out').innerHTML = result('Cost to win a customer (CAC)', money(cac, 2), [
    ['Gross profit / customer / month', money(gp, 2)], ['Months to earn CAC back', isFinite(payback) ? payback.toFixed(1) : 'Never'],
    ['Lifetime value (LTV)', money(ltv)], ['LTV : CAC', ratio.toFixed(1) + ' : 1']
  ], v);
});

wire('f-funnel', function(){
  var vis = pos('fn-visitors'), sr = pos('fn-signup') / 100, br = pos('fn-buy') / 100, price = pos('fn-price'), goal = pos('fn-goal');
  var leads = vis * sr, buyers = leads * br, rev = buyers * price, perVisitor = vis > 0 ? rev / vis : 0;
  var need = (sr > 0 && br > 0 && price > 0) ? Math.ceil(goal / (price * sr * br)) : Infinity;
  var v = goal > 0 && isFinite(need) ? 'To reach ' + money(goal) + ' a month at these rates you need about <b>' + need.toLocaleString() + ' visitors a month</b>. Raising either conversion rate cuts that number faster than more traffic.' : '';
  $('fn-out').innerHTML = result('Revenue per month', money(rev), [
    ['Sign-ups', Math.round(leads).toLocaleString()], ['Customers', buyers < 10 && buyers % 1 ? 'about ' + Math.max(0, Math.round(buyers)) + ' (' + buyers.toFixed(1) + ')' : Math.round(buyers).toLocaleString()], ['Revenue per visitor', money(perVisitor, 2)]
  ], v);
  // Funnel chart. Only numbers and fixed words go into this HTML (nothing a visitor typed as text).
  function cnt(v){ return v < 10 && v % 1 ? (v < 1 ? v.toFixed(2) : v.toFixed(1)) : Math.round(v).toLocaleString(); }
  function step(name, v, note){ var w = vis > 0 ? Math.max(2.5, v / vis * 100) : 0;
    return '<div class="fx-step"><div class="fx-lab"><b>' + name + '</b><span>' + cnt(v) + ' / month</span></div><div class="fx-plot"><i class="fx-bar" style="width:' + w.toFixed(2) + '%"></i></div><span class="fx-pct">' + (vis > 0 ? (v === 0 ? 0 : v / vis * 100 < 1 ? (v / vis * 100).toFixed(2) : Math.round(v / vis * 100)) + '%' : '—') + '<small>' + note + '</small></span></div>'; }
  var leak = sr > 0 && br > 0 ? (sr <= br ? 1 : 2) : 0;
  function conv(rate, lost, verb, i){ return '<div class="fx-conv' + (leak === i ? ' leak' : '') + '"><span class="fx-ar" aria-hidden="true">↓</span><b>' + (rate * 100).toFixed(1) + '%</b> ' + verb + ' <span class="fx-lost">· ' + cnt(lost) + ' don\'t</span>' + (leak === i ? '<span class="fx-tag">Lowest rate</span>' : '') + '</div>'; }
  var html = '<div class="fx" role="img" aria-label="Funnel: ' + Math.round(vis) + ' visitors, ' + Math.round(leads) + ' sign-ups, ' + buyers.toFixed(1) + ' customers a month">' +
    step('Visitors', vis, 'of visitors') + conv(sr, vis - leads, 'sign up', 1) + step('Sign-ups', leads, 'of visitors') + conv(br, leads - buyers, 'buy', 2) + step('Customers', buyers, 'of visitors') + '</div>';
  if(goal > 0 && isFinite(need) && vis > 0){
    var top = Math.max(vis, need), times = need / vis;
    html += '<div class="fx-goal"><p class="fx-gh">Traffic for your ' + money(goal) + ' goal</p>' +
      '<div class="fx-g"><span>You have</span><div class="fx-plot"><i class="fx-bar have" style="width:' + Math.max(2, vis / top * 100).toFixed(2) + '%"></i></div><b>' + Math.round(vis).toLocaleString() + '</b></div>' +
      '<div class="fx-g"><span>You need</span><div class="fx-plot"><i class="fx-bar need" style="width:' + Math.max(2, need / top * 100).toFixed(2) + '%"></i></div><b>' + need.toLocaleString() + '</b></div>' +
      '<p class="fx-gn">' + (times <= 1 ? '<span class="fx-ok">✓ Enough traffic</span> At these rates your current visitors reach the goal.' : '<b>' + (times < 10 ? times.toFixed(1) : Math.round(times)) + '× more visitors</b> at these rates, or double one conversion rate to halve that number.') + '</p></div>';
  }
  $('fn-bars').innerHTML = html;
});

wire('f-email', function(){
  var subs = pos('em-subs'), sends = pos('em-sends'), open = pos('em-open') / 100, click = pos('em-click') / 100, buy = pos('em-buy') / 100, aov = pos('em-aov');
  var orders = subs * sends * open * click * buy, rev = orders * aov, perSub = subs > 0 ? rev / subs : 0;
  $('em-out').innerHTML = result('Email revenue per month', money(rev), [
    ['Orders per month', orders < 10 ? orders.toFixed(1) : Math.round(orders).toLocaleString()], ['Value per subscriber / month', money(perSub, 2)], ['Value per subscriber / year', money(perSub * 12, 2)]
  ], 'Use the yearly value per subscriber as the most you\'d pay to win one new subscriber.');
});

/* ================= BUDGET =================
   The monthly budget dashboard lives in tools/budget/budget.js. */

wire('f-goal', function(){
  var goal = pos('g-goal'), have = pos('g-have'), monthly = pos('g-monthly'), r = n('g-rate') / 100 / 12, months = pos('g-months');
  var bal = have, m = 0;
  if(monthly > 0 || (r > 0 && have > 0)) while(bal < goal && m < 1200){ bal = bal * (1 + r) + monthly; m++; }
  var reach = bal >= goal ? m : Infinity;
  var need = 0;
  if(months > 0){ var f = r > 0 ? (Math.pow(1 + r, months) - 1) / r : months; need = Math.max(0, (goal - have * Math.pow(1 + r, months)) / f); }
  var y = Math.floor(reach / 12), mo = reach % 12;
  $('g-out').innerHTML = result('Time to reach your goal', isFinite(reach) ? (reach === 0 ? 'Done already' : (y ? y + ' yr ' : '') + mo + ' mo') : 'Not at this rate', [
    ['Goal', money(goal)], ['To hit it in ' + (months || '—') + ' months, save', months > 0 ? money(need, 0) + ' / mo' : '—']
  ], isFinite(reach) ? '' : 'Add a monthly amount to get there.');
});

wire('f-efund', function(){
  var ess = pos('e-ess'), months = pos('e-months'), have = pos('e-have'), save = pos('e-save');
  var target = ess * months, gap = Math.max(0, target - have), t = save > 0 ? Math.ceil(gap / save) : Infinity;
  $('e-out').innerHTML = result('Emergency fund target', money(target), [
    ['Still to save', money(gap)], ['Months to get there', gap === 0 ? 'Done' : isFinite(t) ? t + ' months' : 'Add a monthly amount']
  ], gap === 0 ? '<b>Fully funded.</b> Keep it in an easy-to-reach savings account, separate from spending money.' : 'Keep this in a separate savings account you can reach in a day, not invested.');
});

/* ================= SPENDING CHECK ================= */
var WK = 12 / 52;   // monthly to weekly
var SC_VIEW = 'cherry', SC_LAST = null, SC_SIZE = '', SC_WORD = { good: 'Fine', warn: 'A bit over', bad: 'Too much' }, SC_SHORT = { 'Rent or mortgage': 'Rent', 'Subscriptions': 'Subs', 'Fun & hobbies': 'Fun', 'Groceries': 'Food', 'Transport': 'Travel', 'Eating out': 'Eat out', 'Shopping': 'Shop', 'Left over': 'Left' };  // blocks picture state (see drawTree below)
var scWatched = null, scRO = window.ResizeObserver ? new ResizeObserver(function(){ drawTree(false); }) : null;
// Each category is judged as a share of take-home pay. Guides, not laws: [green up to %, yellow up to %].
var SPEND = [
  ['s-housing', 'Rent or mortgage', 30, 40, 'It\'s hard to change fast. At your next lease, look at a cheaper place or a roommate.'],
  ['s-bills', 'Bills', 10, 15, 'Call your phone and insurance companies and ask for a cheaper plan. It often works.'],
  ['s-food', 'Groceries', 15, 20, 'Plan meals for the week and shop with a list.'],
  ['s-transport', 'Transport', 10, 15, 'Check your car payment, insurance and fuel. Could you share rides or take transit sometimes?'],
  ['s-eat', 'Eating out', 5, 10, 'Cook two more meals a week at home.'],
  ['s-shop', 'Shopping', 5, 10, 'Wait 48 hours before buying anything that isn\'t a need.'],
  ['s-subs', 'Subscriptions', 2, 4, 'Cancel anything you didn\'t use in the last 30 days.'],
  ['s-fun', 'Fun & hobbies', 5, 10, 'Keep some fun, just set a monthly limit and stick to it.']
];
var STATUS = {
  good: { cls: 'good', icon: '✓', word: 'Keep doing this' },
  warn: { cls: 'warn', icon: '!', word: 'Think about it' },
  bad:  { cls: 'bad',  icon: '✕', word: 'Cut back' }
};
// Judge each category against the guides. get(id) returns the monthly amount for a field id like 's-food'.
function scRows(get){
  var inc = get('s-income'), rows = [], total = 0;
  SPEND.forEach(function(c){
    var v = get(c[0]); total += v;
    var share = v / inc * 100, st = share <= c[2] ? 'good' : share <= c[3] ? 'warn' : 'bad';
    rows.push({ name: c[1], v: v, share: share, st: st, tip: c[4], target: inc * c[2] / 100, g: c[2], y: c[3] });
  });
  var save = get('s-save'), saveShare = save / inc * 100;
  var saveSt = saveShare >= 15 ? 'good' : saveShare >= 5 ? 'warn' : 'bad';
  rows.push({ name: 'Saving', v: save, share: saveShare, st: saveSt, saving: true, target: inc * .15 });
  total += save;
  return { rows: rows, inc: inc, total: total, left: inc - total };
}
// For Rome's weekly check-in (tools/checkin/): the same plan, from saved monthly numbers ({income, food, ...}).
window.SharpCherryPlan = function(h){
  var d = scRows(function(id){ return Math.max(0, +h[id.slice(2)] || 0); });
  return d.inc > 0 ? { d: d, plan: dpPlan(d) } : null;
};
// Teens (assets/who.js) see "Money in" (jobs and allowance) instead of "Take-home pay".
var PAY_NAME = (function(){ try{ return localStorage.getItem('sharp-who') === 'teen' ? 'Money in' : 'Take-home pay'; }catch(e){ return 'Take-home pay'; } })();
wire('f-spend', function(){
  var inc = pos('s-income'), out = $('s-out');
  if(inc <= 0){ out.innerHTML = '<p class="sc-empty">Enter your monthly take-home pay to see your chart.</p>'; return; }
  var sr = scRows(pos), rows = sr.rows, total = sr.total, left = sr.left;

  // All text below is numbers and fixed wording only (no visitor-typed text), so it is safe as HTML.
  var html = '<div class="sc-sum"><div><span>' + PAY_NAME + '</span><b>' + money(inc) + '</b></div><div><span>Spent + saved</span><b>' + money(total) + '</b></div>' + (left < 0 ? '<div class="sc-over"><span><i class="sc-ic bad" aria-hidden="true">✕</i> Over by</span><b class="neg">' + money(-left) + '</b></div>' : '<div><span>Left over</span><b>' + money(left) + '</b></div>') + '</div>';
  if(left < 0) html += '<p class="sc-alert"><span class="sc-ic bad" aria-hidden="true">✕</span><span><b>You spend ' + money(-left) + ' a month more than you earn.</b> <span class="sc-alert-more">Fix the red rows first.</span></span></p>';
  // Simple limit chart: each row's line in the middle is that category's limit (a goal for saving).
  // Before the line = fine, past the line = too much. Plain dollars, no percent scale.
  // Toolbar: what the colours mean, and a switch between the blocks picture and the bar list.
  html += '<div class="sc-bar-row"><div class="sc-legend"><span aria-hidden="true"><i class="sc-ic good">✓</i>Fine</span><span aria-hidden="true"><i class="sc-ic warn">!</i>A bit over</span><span aria-hidden="true"><i class="sc-ic bad">✕</i>Too much</span><span class="sc-size">' + scSrc() + '<span class="sc-key" aria-hidden="true">' + scKey() + '</span></span></div>' +
    '<div class="sc-switch" role="group" aria-label="Chart style"><button type="button" data-scview="cherry" aria-pressed="' + (SC_VIEW === 'cherry') + '">Rome\'s plan</button><button type="button" data-scview="jar" aria-pressed="' + (SC_VIEW === 'jar') + '">Jar</button><button type="button" data-scview="flow" aria-pressed="' + (SC_VIEW === 'flow') + '">Candles</button><button type="button" data-scview="blocks" aria-pressed="' + (SC_VIEW === 'blocks') + '">Blocks</button><button type="button" data-scview="list" aria-pressed="' + (SC_VIEW === 'list') + '">List</button></div></div>';
  html += '<div class="sc-tree" role="group" aria-label="Where your take-home pay goes"' + (SC_VIEW === 'list' ? ' hidden' : '') + '></div>';
  html += '<div class="sc-listview"' + (SC_VIEW !== 'list' ? ' hidden' : '') + '>';
  html += '<div class="sc-axis" aria-hidden="true"><span></span><span><b style="left:0">$0</b><b class="lim" style="left:50%">Limit</b><b style="left:100%">2× limit</b></span><span>Spent / limit</span><span></span></div>';
  html += '<ul class="sc-chart" aria-label="What you spend in each category compared with your limit">';
  rows.forEach(function(r){
    var S = STATUS[r.st], word = r.saving ? (r.st === 'good' ? 'Goal met' : 'Save more') : { good: 'Fine', warn: 'A bit over', bad: 'Too much' }[r.st];
    var lim = Math.max(1, r.target), w = Math.min(100, r.v / (2 * lim) * 100);
    var label = r.saving ? 'goal' : 'limit';
    html += '<li class="' + S.cls + '" tabindex="0" title="' + r.name + ': you spend ' + money(r.v) + '. Your ' + label + ' is ' + money(r.target) + '. ' + word + '.">' +
      '<span class="sc-name">' + r.name + '</span>' +
      '<span class="sc-track' + (r.v > 2 * lim ? ' over' : '') + '"><i style="width:' + (r.v > 0 ? Math.max(1.5, w).toFixed(2) : 0) + '%"></i>' + (r.v > 2 * lim ? '<b class="sc-cap" aria-hidden="true">›</b>' : '') + '</span>' +
      '<span class="sc-val">' + money(r.v) + ' <small>/ ' + money(r.target) + '</small></span>' +
      '<span class="sc-st"><i class="sc-ic ' + S.cls + '" aria-hidden="true">' + S.icon + '</i><span class="sc-w">' + word + '</span></span></li>';
  });
  html += '</ul>';
  html += '<p class="sc-axt">The line is your limit. A bar past the line means too much. For saving, the line is your goal: try to reach it.</p></div>';
  html += '<p class="sc-detail" aria-live="polite"></p>';
  var bad = rows.filter(function(r){ return r.st === 'bad'; }), warn = rows.filter(function(r){ return r.st === 'warn'; });
  var todo = [];
  bad.concat(warn).forEach(function(r){
    if(r.saving) todo.push('<li class="' + r.st + '"><b>Saving:</b> aim for about ' + money(r.target / 52 * 12) + ' a week (' + money(r.target) + ' a month, 15% of your pay). Set it to move automatically on payday.</li>');
    else todo.push('<li class="' + r.st + '"><b>' + r.name + ':</b> ' + (r.st === 'bad' ? 'cut back to about ' + money(r.target / 52 * 12) + ' a week (' + money(r.target) + ' a month). ' : 'a little high. ') + r.tip + '</li>');
  });
  // Rome gives the opinion. It's worked out right here in the browser from fixed guides; the numbers never leave the device.
  html += '<div class="ch-take"><span class="ch-face" aria-hidden="true">R</span><div><h3 class="sc-h">Rome\'s take</h3><p>' + (left < 0 ? 'You\'re spending more than you earn. Let\'s fix the red ones first, one a week.' : todo.length ? 'Here\'s what I\'d change, biggest win first.' : 'Nice. You\'re inside every guide.') + '</p><a class="ch-track" href="tools/checkin/index.html" data-handoff>Track it weekly with Rome →</a></div><button type="button" class="ch-talk" data-cherry hidden>Talk to Rome</button></div>';

  html += todo.length ? '<ul class="sc-todo">' + todo.join('') + '</ul>' : '<p class="sc-ok"><span class="sc-ic good" aria-hidden="true">✓</span> Keep doing what you\'re doing. Got extra? Put it in savings.</p>';
  // Short version for wide screens, where the chart and the boxes share one screen.
  if(todo.length){
    var mini = bad.map(function(r){ return '<li class="bad"><b>Rome says cut:</b> ' + (r.saving ? 'save about ' + money(r.target / 52 * 12) + ' a week' : r.name + ' to about ' + money(r.target / 52 * 12) + ' a week') + '.</li>'; });
    if(warn.length) mini.push('<li class="warn"><b>Think about:</b> ' + warn.map(function(r){ return r.name; }).join(', ') + '.</li>');
    html += '<ul class="sc-mini">' + mini.join('') + '</ul>';
  }
  out.innerHTML = html;
  SC_LAST = { rows: rows, inc: inc, left: left, total: total };
  drawTree(true);
  if(window.SharpCherry) window.SharpCherry.wire(out);   // the "Talk to Rome" button (assets/voice.js)
});

/* ---------- Spending check: the "blocks" picture (a treemap) ----------
   Each block's area is its share of the money. Colour + icon + word give the status.
   Squarified layout keeps blocks close to square so they're easy to compare. */
function scWorst(row, side){ var s = 0, mx = 0, mn = Infinity; row.forEach(function(r){ s += r.a; mx = Math.max(mx, r.a); mn = Math.min(mn, r.a); }); return Math.max(side * side * mx / (s * s), s * s / (side * side * mn)); }
function squarify(items, W, H){
  var total = items.reduce(function(a, it){ return a + it.v; }, 0), rects = [], x = 0, y = 0, w = W, h = H;
  var rest = items.map(function(it){ return { it: it, a: it.v / total * W * H }; });
  while(rest.length){
    var side = Math.min(w, h), row = [], best = Infinity, i = 0;
    while(i < rest.length){ var cand = row.concat([rest[i]]), r = scWorst(cand, side); if(r <= best){ row = cand; best = r; i++; } else break; }
    var sum = row.reduce(function(a, r){ return a + r.a; }, 0), thick = sum / side;
    if(w >= h){ var yy = y; row.forEach(function(r){ var hh = r.a / thick; rects.push({ it: r.it, x: x, y: yy, w: thick, h: hh }); yy += hh; }); x += thick; w -= thick; }
    else { var xx = x; row.forEach(function(r){ var ww = r.a / thick; rects.push({ it: r.it, x: xx, y: y, w: ww, h: thick }); xx += ww; }); y += thick; h -= thick; }
    rest = rest.slice(row.length);
  }
  return rects;
}
function scInfo(r, inc){
  if(r.pay) return { title: PAY_NAME, line: money(r.v) + ' comes in each month. Every candle after it is money going out.' };
  if(r.more) return { title: r.name, line: money(r.v) + ' in ' + r.more.length + ' smaller ones: ' + r.more.map(function(m){ return (SC_SHORT[m.name] || m.name) + ' ' + money(m.v); }).join(', ') + '. Tap it, or tap List, to check each one.' };
  if(r.left) return { title: 'Left over', line: money(r.v) + ' · ' + pct(r.v / inc * 100, 0) + ' of your pay not spent or saved yet. Give it a job: savings or debt.' };
  var word = r.saving ? (r.st === 'good' ? 'Goal met' : 'Save more') : SC_WORD[r.st];
  var base = money(r.v) + ' · ' + pct(r.share, 0) + ' of pay · ' + (r.saving ? 'goal ' : 'limit ') + money(r.target) + ' · ' + word;
  var tip = r.saving ? (r.st === 'good' ? 'Nice: you save at least 15% of your pay.' : 'Aim for about ' + money(r.target) + ' a month (15% of your pay), moved automatically on payday.')
    : r.st === 'good' ? 'Inside the guide. Keep it there.' : r.tip;
  return { title: r.name, line: base + '. ' + tip };
}
// Which numbers the chart shows, until the visitor types their own: the example, or the demo's numbers (assets/who.js). Fixed text.
var SC_EDITED = false;
(function(){ var f = $('f-spend'); if(f) f.addEventListener('input', function(e){ if(e.isTrusted) SC_EDITED = true; }, true); })();
function scSrc(){ return SC_EDITED ? '' : window.SharpDemoNums ? '<b class="sc-src">From your demo</b> · ' : '<b class="sc-src">Example numbers</b> · '; }
function scKey(){ return SC_VIEW === 'jar' ? 'Gold = kept · cyan = Rome\'s plan' : SC_VIEW === 'cherry' ? 'Per week · cyan = spending down' : SC_VIEW === 'blocks' ? 'Bigger block = more money' : 'Line = limit'; }
function scShow(r, inc){
  var p = document.querySelector('#s-out .sc-detail'); if(!p) return;
  var info = scInfo(r, inc); p.textContent = '';
  var b = document.createElement('b'); b.textContent = info.title + ': '; p.appendChild(b); p.appendChild(document.createTextNode(info.line));
  Array.prototype.forEach.call(document.querySelectorAll('#s-out [data-name]'), function(t){ t.classList.toggle('on', t.getAttribute('data-name') === info.title || (t.getAttribute('data-has') || '').split('|').indexOf(info.title) >= 0); });
}
function drawTree(animate){
  var box = document.querySelector('#s-out .sc-tree'); if(!box || !SC_LAST || box.hidden) return;
  var W = box.clientWidth, H = box.clientHeight; if(W < 40 || H < 40) return;
  if(!animate && SC_VIEW + W + 'x' + H === SC_SIZE && box.firstChild) return;  // same size as last time: nothing to redraw
  SC_SIZE = SC_VIEW + W + 'x' + H;
  if(scRO && box !== scWatched){ if(scWatched) scRO.unobserve(scWatched); scRO.observe(box); scWatched = box; }
  box.classList.toggle('flow', SC_VIEW === 'flow');
  var key = document.querySelector('#s-out .sc-key'); if(key) key.textContent = scKey();
  box.classList.toggle('cherry', SC_VIEW === 'cherry'); box.classList.toggle('jar', SC_VIEW === 'jar'); box.setAttribute('aria-label', 'Where your take-home pay goes');
  if(SC_VIEW === 'jar'){ drawJar(box, W, H, animate); return; }
  if(SC_VIEW === 'cherry'){ drawCherry(box, W, H, animate); return; }
  if(SC_VIEW === 'flow'){ drawFlow(box, W, H, animate); return; }
  var d = SC_LAST, items = d.rows.filter(function(r){ return r.v > 0; }).map(function(r){ return r; });
  if(d.left > 0) items.push({ name: 'Left over', v: d.left, left: true });
  items.sort(function(a, b){ return b.v - a.v; });
  // Narrow screens: blocks under 7.5% of the total would be too small to read, so they share one "More" block.
  var sum = items.reduce(function(a, r){ return a + r.v; }, 0), small = W < 480 ? items.filter(function(r){ return r.v / sum < 0.075; }) : [];
  if(small.length >= 2){
    var rank = { bad: 3, warn: 2, good: 1 }, worstSt = small.reduce(function(a, r){ return !r.left && rank[r.st] > rank[a] ? r.st : a; }, 'good');
    items = items.filter(function(r){ return small.indexOf(r) < 0; });
    items.push({ name: small.length + ' more', v: small.reduce(function(a, r){ return a + r.v; }, 0), more: small, st: worstSt });
    items.sort(function(a, b){ return b.v - a.v; });
  }
  box.textContent = '';
  if(!items.length){ var e = document.createElement('p'); e.className = 'sc-empty'; e.textContent = 'Enter what you spend to see your blocks.'; box.appendChild(e); return; }
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  squarify(items, W, H).forEach(function(rc, i){
    var r = rc.it, st = r.left ? 'left' : r.st, t = document.createElement('button');
    t.type = 'button'; t.className = 'sc-tile st-' + st; t.setAttribute('data-name', r.left ? 'Left over' : r.name);
    t.style.left = rc.x + 'px'; t.style.top = rc.y + 'px'; t.style.width = Math.max(0, rc.w - 3) + 'px'; t.style.height = Math.max(0, rc.h - 3) + 'px';
    var info = scInfo(r, d.inc); t.setAttribute('aria-label', info.title + ': ' + info.line);
    if(r.more){ t.classList.add('more'); t.setAttribute('data-has', r.more.map(function(m){ return m.name; }).join('|')); }
    var size = rc.w >= 118 && rc.h >= 74 ? 'l' : rc.w >= 76 && rc.h >= 46 ? 'm' : rc.w >= 44 && rc.h >= 28 ? 's' : 'xs';
    t.classList.add('sz-' + size);
    var top = document.createElement('span'); top.className = 't-top';
    if(!r.left){ var ic = document.createElement('i'); ic.className = 'sc-ic ' + r.st; ic.setAttribute('aria-hidden', 'true'); ic.textContent = STATUS[r.st].icon; top.appendChild(ic); }
    if(size !== 'xs'){ var full = r.left ? 'Left over' : r.name, nm = document.createElement('b'); nm.className = 't-name';
      // Short names in narrow blocks so nothing gets cut off; the full name is in the detail line and for screen readers.
      nm.textContent = (rc.w < 130 || size === 's') && SC_SHORT[full] ? SC_SHORT[full] : full; top.appendChild(nm); }
    t.appendChild(top);
    if(size === 'l' || size === 'm' || (size === 's' && rc.h >= 76)){ var v = document.createElement('b'); v.className = 't-val'; v.textContent = money(r.v); t.appendChild(v); }
    // Short "l" blocks drop the sub-line first, then the word, so nothing is cut in half (the icon and detail line still say it).
    if(size === 'l' && rc.h >= 112){ var sub = document.createElement('span'); sub.className = 't-sub';
      sub.textContent = r.left || r.more || rc.w < 165 ? pct((r.left || r.more ? r.v / d.inc * 100 : r.share), 0) + ' of pay' : pct(r.share, 0) + ' of pay · ' + (r.saving ? 'goal ' : 'limit ') + money(r.target); t.appendChild(sub); }
    if(size === 'l' && rc.h >= 96){
      if(!r.left){ var w = document.createElement('span'); w.className = 't-word'; w.textContent = r.more ? (r.st === 'good' ? 'All fine' : 'Worst: ' + SC_WORD[r.st]) : r.saving ? (r.st === 'good' ? 'Goal met' : 'Save more') : SC_WORD[r.st]; t.appendChild(w); } }
    if(animate && !reduce){ t.style.animationDelay = (i * 35) + 'ms'; t.classList.add('grow'); }
    var show = function(){ scShow(r, d.inc); };
    t.addEventListener('click', r.more ? function(){ var lb = document.querySelector('#s-out [data-scview="list"]'); if(lb) lb.click(); } : show); t.addEventListener('focus', show); t.addEventListener('pointerenter', function(e){ if(e.pointerType === 'mouse') show(); });
    box.appendChild(t);
  });
  // Start on the most useful block: the biggest overspend, else the biggest block.
  var worst = d.rows.filter(function(r){ return r.st === 'bad' && !r.saving; }).sort(function(a, b){ return (b.v - b.target) - (a.v - a.target); })[0] || d.rows.filter(function(r){ return r.st !== 'good'; })[0] || items[0];
  scShow(worst, d.inc);
}
document.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('[data-scview]'); if(!b) return;
  SC_VIEW = b.getAttribute('data-scview');
  var out = document.getElementById('s-out');
  out.querySelector('.sc-tree').hidden = SC_VIEW === 'list'; out.querySelector('.sc-listview').hidden = SC_VIEW !== 'list';
  Array.prototype.forEach.call(out.querySelectorAll('[data-scview]'), function(x){ x.setAttribute('aria-pressed', String(x === b)); });
  if(SC_VIEW !== 'list') drawTree(true);
});
/* ---------- Spending check: the "candles" picture (a money-flow chart in trading-chart style) ----------
   Pay is one green candle going up. Each thing you spend on is a candle stepping down from where the money was,
   coloured by its status (colour + icon under it + word in the detail line). The thin line under each candle
   reaches down as far as its limit; a white notch marks the limit when the candle goes past it.
   The dotted line and tag on the right show what's left over, like the price line on a trading chart. */
function scEl(tag, at, parent){ var e = document.createElementNS('http://www.w3.org/2000/svg', tag); for(var k in at) e.setAttribute(k, at[k]); if(parent) parent.appendChild(e); return e; }
function scStep(span){ var raw = span / 5, p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), f = raw / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; }
function scK(v){ var a = Math.abs(v), s = v < 0 ? '−$' : '$'; return a >= 1000 ? s + (a / 1000).toFixed(a % 1000 ? 1 : 0).replace(/\.0$/, '') + 'k' : s + Math.round(a); }
function drawFlow(box, W, H, animate){
  var d = SC_LAST, inc = d.inc;
  var spend = d.rows.filter(function(r){ return r.v > 0 && !r.saving; }).sort(function(a, b){ return b.v - a.v; });
  var saving = d.rows.filter(function(r){ return r.saving && r.v > 0; });
  var cols = [{ name: PAY_NAME, short: 'Pay', pay: true, v: inc, open: 0, close: inc }], lvl = inc;
  spend.concat(saving).forEach(function(r){ cols.push({ r: r, name: r.name, short: SC_SHORT[r.name] || r.name, v: r.v, open: lvl, close: lvl - r.v }); lvl -= r.v; });
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var AX = W < 420 ? 44 : 54, TOP = 34, narrow = (W - AX) / (cols.length + 1) < 46, BOT = narrow ? 24 : 40;
  var PW = W - AX - 8, PH = H - TOP - BOT; box.textContent = '';
  if(PH < 50){ return; }
  var lo = Math.min(0, d.left), step = scStep(inc - lo), yMin = Math.floor(lo / step) * step, yMax = Math.ceil(inc * 1.06 / (step / 2)) * (step / 2);   // a little headroom above the pay candle
  var Y = function(v){ return TOP + (yMax - v) / (yMax - yMin) * PH; }, cw = PW / (cols.length + 1), bw = Math.max(6, Math.min(34, cw * .56));
  var X = function(i){ return 8 + cw * (i + .5); };
  var svg = scEl('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true', class: 'fl-svg' }, box);
  // Grid: horizontal at each price step, vertical at each candle (faint, like a trading chart).
  var grid = scEl('g', { class: 'fl-grid' }, svg);
  for(var v = yMin; v <= yMax + 1e-6; v += step){
    scEl('line', { x1: 0, x2: W - AX, y1: Y(v), y2: Y(v), class: v === 0 ? 'zero' : '' }, grid);
    var t = scEl('text', { x: W - AX + 8, y: Y(v) + 4, class: 'fl-ax' }, svg); t.textContent = scK(v);
  }
  cols.concat([{}]).forEach(function(c, i){ scEl('line', { x1: X(i), x2: X(i), y1: TOP - 6, y2: TOP + PH }, grid); });
  scEl('line', { x1: W - AX, x2: W - AX, y1: 0, y2: H, class: 'fl-edge' }, svg);
  // Header, like a ticker: what's left and what share of pay that is.
  var hd = scEl('text', { x: 10, y: 21, class: 'fl-hd' }, svg), hv = scEl('tspan', { class: d.left < 0 ? 'neg' : 'pos' }, hd);
  hv.textContent = (d.left < 0 ? '' : '+') + money(d.left) + ' (' + (d.left < 0 ? '' : '+') + pct(d.left / inc * 100, 1) + ')';
  var hl = scEl('tspan', { class: 'fl-hl', dx: 8 }, hd); hl.textContent = d.left < 0 ? 'over your pay' : 'left over this month';
  // Candles.
  var layer = scEl('g', {}, svg);
  cols.forEach(function(c, i){
    var st = c.pay ? 'pay' : c.r.st, g = scEl('g', { class: 'fl-c st-' + st, 'data-name': c.name }, layer), x = X(i);
    var y1 = Y(Math.max(c.open, c.close)), y2 = Y(Math.min(c.open, c.close));
    if(!c.pay){
      var lim = c.open - c.r.target;   // where the money would be if this spend sat exactly on its limit
      scEl('line', { x1: x, x2: x, y1: Y(c.open) - 6, y2: Math.max(Y(lim), y2), class: 'wick' }, g);
      if(c.r.target < c.v) scEl('line', { x1: x - bw / 2 - 3, x2: x + bw / 2 + 3, y1: Y(lim), y2: Y(lim), class: 'notch' }, g);
    }
    var body = scEl('rect', { x: x - bw / 2, y: y1, width: bw, height: Math.max(2, y2 - y1), rx: 2, class: 'body' }, g);
    if(c.r && c.r.target < c.v) g.appendChild(g.querySelector('.notch'));   // keep the limit notch on top of the body
    if(animate && !reduce){ body.style.animationDelay = (i * 70) + 'ms'; g.classList.add('grow', c.pay ? 'up' : 'down'); }
    // Axis label and status icon under each candle.
    if(!narrow){ var lb = scEl('text', { x: x, y: TOP + PH + 16, class: 'fl-x' }, svg); lb.textContent = c.short; }
    if(c.pay){ var pt = scEl('text', { x: x, y: H - 7, class: 'fl-x pay' }, svg); pt.textContent = narrow ? 'Pay' : ''; }
    else { var ic = scEl('g', { class: 'fl-ic ' + st, transform: 'translate(' + x + ',' + (H - 12) + ')' }, svg);
      scEl('circle', { r: 7.5 }, ic); var it = scEl('text', { y: 3.5 }, ic); it.textContent = STATUS[st].icon; }
  });
  // White trend line from the top of pay, then down step by step, ending in an arrow at what's left.
  var pts = [[X(0), Y(inc)]];
  cols.slice(1).forEach(function(c, i){ pts.push([X(i + 1), Y(c.close)]); });
  var end = [X(cols.length) - 4, Y(d.left)]; pts.push(end);
  var path = scEl('polyline', { points: pts.map(function(p){ return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), class: 'fl-trend', pathLength: 1 }, svg);
  var prev = pts[pts.length - 2], ang = Math.atan2(end[1] - prev[1], end[0] - prev[0]);
  var head = function(a){ return (end[0] - 11 * Math.cos(ang + a)).toFixed(1) + ',' + (end[1] - 11 * Math.sin(ang + a)).toFixed(1); };
  var arrow = scEl('polyline', { points: head(.5) + ' ' + end[0].toFixed(1) + ',' + end[1].toFixed(1) + ' ' + head(-.5), class: 'fl-arrow' }, svg);
  if(animate && !reduce){ path.classList.add('draw'); arrow.classList.add('pop'); arrow.style.animationDelay = (cols.length * 70 + 450) + 'ms'; }
  // Left-over price line + tag on the axis.
  scEl('line', { x1: 0, x2: W - AX, y1: Y(d.left), y2: Y(d.left), class: 'fl-now ' + (d.left < 0 ? 'neg' : 'pos') }, svg);
  scEl('circle', { cx: end[0] + 4, cy: Y(d.left), r: 3.5, class: 'fl-dot ' + (d.left < 0 ? 'neg' : 'pos') }, svg);
  var tag = scEl('g', { class: 'fl-tag ' + (d.left < 0 ? 'neg' : 'pos'), transform: 'translate(' + (W - AX + 2) + ',' + Y(d.left) + ')' }, svg);
  scEl('rect', { x: 0, y: -10, width: AX - 4, height: 20, rx: 3 }, tag); var tt = scEl('text', { x: (AX - 4) / 2, y: 4 }, tag); tt.textContent = scK(d.left);
  // Crosshair that follows the finger or mouse, with its own price tag.
  var ch = scEl('g', { class: 'fl-ch' }, svg); ch.style.display = 'none';
  var chv = scEl('line', { y1: TOP - 6, y2: TOP + PH }, ch), chh = scEl('line', { x1: 0, x2: W - AX }, ch), cht = scEl('g', {}, ch);
  scEl('rect', { x: W - AX + 2, y: -10, width: AX - 4, height: 20, rx: 3 }, cht); var chx = scEl('text', { x: W - AX + 2 + (AX - 4) / 2, y: 4 }, cht);
  var pick = function(i){ var c = cols[i]; scShow(c.pay ? { left: false, name: PAY_NAME, pay: true, v: inc } : c.r, inc); chv.setAttribute('x1', X(i)); chv.setAttribute('x2', X(i)); };
  box.onpointermove = function(e){
    var rc = box.getBoundingClientRect(), px = e.clientX - rc.left, py = Math.max(TOP, Math.min(TOP + PH, e.clientY - rc.top));
    var i = Math.max(0, Math.min(cols.length - 1, Math.floor((px - 8) / cw)));
    ch.style.display = ''; chh.setAttribute('y1', py); chh.setAttribute('y2', py); cht.setAttribute('transform', 'translate(0,' + py + ')');
    chx.textContent = scK(Math.round(yMax - (py - TOP) / PH * (yMax - yMin))); pick(i);
  };
  box.onpointerdown = box.onpointermove;   // a tap on a touch screen shows it too
  box.onpointerleave = function(e){ if(e.pointerType === 'mouse') ch.style.display = 'none'; };
  // Invisible buttons over each candle so keyboards and screen readers can use the chart too.
  cols.forEach(function(c, i){
    var b = document.createElement('button'); b.type = 'button'; b.className = 'fl-hit'; b.setAttribute('data-name', c.name);
    b.style.left = (X(i) - cw / 2) + 'px'; b.style.width = cw + 'px'; b.style.top = TOP + 'px'; b.style.height = PH + 'px';
    var info = c.pay ? { title: PAY_NAME, line: money(inc) + ' comes in.' } : scInfo(c.r, inc); b.setAttribute('aria-label', info.title + ': ' + info.line);
    b.addEventListener('focus', function(){ ch.style.display = ''; chh.setAttribute('y1', Y(c.close)); chh.setAttribute('y2', Y(c.close)); cht.setAttribute('transform', 'translate(0,' + Y(c.close) + ')'); chx.textContent = scK(c.close); pick(i); });
    b.addEventListener('click', function(){ pick(i); });
    box.appendChild(b);
  });
  var worst = d.rows.filter(function(r){ return r.st === 'bad' && !r.saving; }).sort(function(a, b){ return (b.v - b.target) - (a.v - a.target); })[0] || d.rows.filter(function(r){ return r.st !== 'good'; })[0] || d.rows[0];
  scShow(worst, inc);
}
/* ---------- Spending check: the money jar (opens first) ----------
   The jar holds what you keep each month: your pay minus what you spend (so saving + left over). Gold = kept now,
   the cyan layer on top = what Rome's plan adds, the dashed line = keep 20% of your pay (the same goal as the Wealth
   tracker). Words always say it too. Worked out on this device; nothing leaves it. Drawing: assets/jar.js. */
var JAR_LAST = null, JAR_KEPT = 0;   // last fill and amount, so the jar rises or drops from where it was instead of from empty
function jarData(d){
  var plan = dpPlan(d), spend = d.rows.reduce(function(a, r){ return a + (r.saving ? 0 : r.v); }, 0);
  var kept = d.inc - spend, extra = plan.saved / WK, withPlan = kept + extra, goal = d.inc * .2;
  var cap = Math.max(d.inc * .3, withPlan * 1.12, kept * 1.12, 1), rate = kept / d.inc;
  var st = kept < 0 ? 'bad' : rate >= .2 ? 'good' : rate >= .1 ? 'warn' : 'bad';
  var word = kept < 0 ? 'Leaking' : { good: 'On track', warn: 'Getting there', bad: 'Fill it up' }[st];
  return { kept: kept, extra: extra, withPlan: withPlan, goal: goal, cap: cap, rate: rate, st: st, word: word, save: d.rows.filter(function(r){ return r.saving; })[0].v, plan: plan };
}
function jarLine(j, d){
  if(j.kept < 0) return 'You spend ' + money(-j.kept) + ' a month more than you earn, so your jar is leaking. ' + (j.extra > .5 ? 'My plan fixes the biggest overspends first, one a week. Tap Rome\'s plan to see it.' : 'Cut the red ones first.');
  var a = 'You keep ' + money(j.kept) + ' a month' + (d.left > 0 && j.save > 0 ? ' (' + money(j.save) + ' saved + ' + money(d.left) + ' left over)' : '') + ': ' + pct(j.rate * 100, 0) + ' of your pay. ';
  if(j.extra > .5) return a + 'My plan adds ' + money(j.extra) + ' a month, so your jar fills with ' + money(j.withPlan * 12) + ' a year. Tap Rome\'s plan to see it week by week.';
  return a + (j.st === 'good' ? 'That\'s 20% or more. Move it to savings on payday so it stays kept.' : 'Aim for 20% (' + money(j.goal) + ' a month). Spend less or earn more to fill it.');
}
function drawJar(box, W, H, animate){
  var d = SC_LAST, j = jarData(d), fill = Math.max(0, j.kept) / j.cap;
  var aw = Math.round(Math.min(H * 200 / 260, W * (W < 420 ? .4 : .42))), iw = W - aw - (W < 420 ? 22 : 30), labels = aw >= 135;
  var sm = H < 175 || iw < 230, xs = H < 150 || iw < 190;
  // A resize (or the caption below changing height) only resizes the jar and rewrites the words, so the coins keep falling.
  var wrap = box.querySelector('.jar-wrap'), key = [fill, j.withPlan, j.goal, j.kept < 0, labels].join('|'), same = !animate && wrap && box.__jar === key;
  if(!same){
    box.textContent = ''; box.__jar = key;
    wrap = document.createElement('div'); wrap.className = 'jar-wrap'; box.appendChild(wrap);
    var art = document.createElement('div'); art.className = 'jar-art'; wrap.appendChild(art);
    var info = document.createElement('div'); info.className = 'jar-info'; wrap.appendChild(info);
  }
  art = wrap.querySelector('.jar-art'); info = wrap.querySelector('.jar-info');
  art.style.width = aw + 'px'; wrap.classList.toggle('sm', sm); wrap.classList.toggle('xs', xs); wrap.classList.toggle('lg', H >= 300 && iw >= 300);
  info.textContent = '';
  var p = function(cls){ var e = document.createElement('p'); e.className = cls; info.appendChild(e); return e; };
  var line = function(parent, tag, cls, text){ var e = document.createElement(tag); if(cls) e.className = cls; if(text != null) e.textContent = text; parent.appendChild(e); return e; };
  p('jar-k').textContent = 'Your money jar';
  var big = p('jar-big'), num = line(big, 'b'); line(big, 'span', null, 'kept a month');
  num.__jv = same ? Math.max(0, j.kept) : JAR_KEPT; SharpJar.count(num, Math.max(0, j.kept), money); JAR_KEPT = Math.max(0, j.kept);
  p('jar-sub').textContent = j.kept < 0 ? 'You spend more than you earn' : money(j.kept * 12) + ' a year · ' + pct(j.rate * 100, 0) + ' of your pay';
  var stl = p('jar-st'); line(stl, 'i', 'sc-ic ' + j.st, STATUS[j.st].icon).setAttribute('aria-hidden', 'true'); line(stl, 'span', null, xs ? j.word : j.word + ' · goal 20%');
  if(j.extra > .5){ var pl = p('jar-plan'); line(pl, 'i').setAttribute('aria-hidden', 'true'); line(pl, 'span', null, sm ? '+' + money(j.extra) + ' a month with Rome\'s plan' : 'Rome\'s plan: +' + money(j.extra) + ' a month → ' + money(j.withPlan * 12) + ' a year'); }
  if(!same){
    SharpJar.draw(art, { fill: fill, plan: j.extra > .5 ? Math.max(0, j.withPlan) / j.cap : null, goal: j.goal / j.cap, goalText: labels ? '20% goal' : '', planText: labels ? '+' + money(j.extra) : '', leak: j.kept < 0,
      from: JAR_LAST == null ? 0 : JAR_LAST, animate: animate, coins: JAR_LAST == null || fill > JAR_LAST + .004 ? 5 : 0, icon: 'assets/rome.svg' });
    JAR_LAST = fill;
  }
  box.setAttribute('aria-label', 'Your money jar: you keep ' + money(Math.max(0, j.kept)) + ' a month. ' + j.word + '.');
  var dt = document.querySelector('#s-out .sc-detail');
  if(dt){ dt.textContent = ''; var b = document.createElement('b'); b.textContent = 'Rome · Your jar: '; dt.appendChild(b); dt.appendChild(document.createTextNode(jarLine(j, d))); }
}
/* ---------- Spending check: "Rome's plan" (weekly candles) ----------
   Rome's weekly plan: each week Rome changes one thing, biggest overspend first, until every category sits on its limit.
   Week candles step down from what you spend a week now; a glowing cyan candle means spending went down that week.
   The dashed line is Rome's goal. It's a plan worked out from fixed guides (a goal, not a forecast), on this device only. */

function dpPlan(d){
  var spend = d.rows.filter(function(r){ return !r.saving; }), now = spend.reduce(function(a, r){ return a + r.v; }, 0) * WK;
  var fix = spend.filter(function(r){ return r.st !== 'good' && r.v > r.target; }).sort(function(a, b){ return (b.v - b.target) - (a.v - a.target); });
  var weeks = [{ n: 0, v: now }], lvl = now;
  fix.forEach(function(r, i){ var cut = (r.v - r.target) * WK; lvl -= cut; weeks.push({ n: i + 1, v: lvl, open: lvl + cut, r: r, cut: cut }); });
  while(weeks.length < 5){ weeks.push({ n: weeks.length, v: lvl, open: lvl, hold: true }); }
  return { now: now, goal: lvl, weeks: weeks, saved: now - lvl };
}
function dpLine(w, plan, d){
  if(w.n === 0) return { t: 'Now', l: 'You spend about ' + money(plan.now) + ' a week (' + money(plan.now / WK) + ' a month). ' + (plan.saved > 0.5 ? 'My plan gets that to ' + money(plan.goal) + ' a week, one change at a time.' : 'That\'s inside every guide. Keep it there.') };
  if(w.hold) return { t: 'Week ' + w.n, l: plan.saved > 0.5 ? 'Keep it at ' + money(w.v) + ' a week. Move the ' + money(plan.saved) + ' a week you freed into savings: that\'s ' + money(plan.saved * 52) + ' a year.' : 'Keep going. Any extra money? Put it in savings on payday.' };
  return { t: 'Week ' + w.n + ' · ' + w.r.name, l: 'Cut ' + money(w.cut) + ' a week: from ' + money(w.r.v * WK) + ' to ' + money(w.r.target * WK) + '. ' + w.r.tip + ' You\'d spend ' + money(w.v) + ' a week.' };
}
function dpShow(w, plan, d){
  var p = document.querySelector('#s-out .sc-detail'); if(!p) return;
  var info = dpLine(w, plan, d); p.textContent = '';
  var b = document.createElement('b'); b.textContent = 'Rome · ' + info.t + ': '; p.appendChild(b); p.appendChild(document.createTextNode(info.l));
  Array.prototype.forEach.call(document.querySelectorAll('#s-out .dp-c'), function(g){ g.classList.toggle('on', +g.getAttribute('data-n') === w.n); });
}
var PC_N = 0;
function scTW(t, est){ try{ var w = t.getComputedTextLength(); return w > 0 ? w : est; }catch(e){ return est; } }   // measured text width
function scGrad(defs, id, at, list){ var g = scEl('linearGradient', Object.assign({ id: id }, at), defs); list.forEach(function(s){ scEl('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] == null ? 1 : s[2] }, g); }); return g; }
function drawCherry(box, W, H, animate){
  var d = SC_LAST, plan = dpPlan(d), ws = plan.weeks, n = ws.length, cut = plan.saved > 0.5;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, big = H >= 220 && W >= 420;
  var AX = W < 420 ? 52 : 64, TOP = big ? 58 : 36, BOT = 40, PW = W - AX - 8, PH = H - TOP - BOT; box.textContent = '';
  if(PH < 50) return;
  var hi = plan.now, lo = plan.goal, pad = Math.max((hi - lo) * .22, hi * .05, 5);
  var step = scStep(hi - lo + 2 * pad), yMin = Math.max(0, Math.floor((lo - pad) / step) * step), yMax = Math.ceil((hi + pad) / step) * step;
  var Y = function(v){ return TOP + (yMax - v) / (yMax - yMin) * PH; }, cw = PW / n, bw = Math.max(10, Math.min(46, cw * .48));
  var X = function(i){ return 8 + cw * (i + .5); }, id = 'pc' + (++PC_N), url = function(k){ return 'url(#' + id + k + ')'; };
  var nowSt = d.left < 0 ? 'bad' : cut ? 'warn' : 'good', nowCol = { bad: '#ff5a6e', warn: '#ffd43b', good: '#22d3ee' }[nowSt];
  var svg = scEl('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true', class: 'fl-svg pc' }, box), defs = scEl('defs', {}, svg);
  // Colours run from where you are now (orange: spending too much) to Rome's goal (green).
  scGrad(defs, id + 'l', { gradientUnits: 'userSpaceOnUse', x1: X(0), x2: X(n - 1), y1: 0, y2: 0 }, cut ? [[0, nowCol], [.4, '#c6f26b'], [.72, '#5eead4'], [1, '#22d3ee']] : [[0, '#22d3ee'], [1, '#a5f3fc']]);
  scGrad(defs, id + 'b', { x1: 0, x2: 0, y1: 0, y2: 1 }, [[0, '#a5f3fc'], [.45, '#22d3ee'], [1, '#0e7490']]);
  scGrad(defs, id + 'g', { x1: 0, x2: 1, y1: 0, y2: 0 }, cut ? [[0, nowCol, .1], [.45, '#c6f26b', .06], [1, '#22d3ee', .13]] : [[0, '#22d3ee', .08], [1, '#22d3ee', .13]]);
  scGrad(defs, id + 'f', { x1: 0, x2: 0, y1: 0, y2: 1 }, [[0, '#fff', .5], [1, '#fff', 0]]);
  var mask = scEl('mask', { id: id + 'm' }, defs); scEl('rect', { x: 0, y: Y(hi), width: W, height: TOP + PH - Y(hi), fill: url('f') }, mask);
  // Backdrop: warm where you are, cool where Rome takes you.
  scEl('rect', { x: 0, y: TOP - 14, width: W - AX, height: PH + 14, rx: 12, fill: url('g') }, svg);
  var grid = scEl('g', { class: 'fl-grid' }, svg);
  for(var v = yMin; v <= yMax + 1e-6; v += step){
    scEl('line', { x1: 0, x2: W - AX, y1: Y(v), y2: Y(v) }, grid);
    if(Math.abs(Y(v) - Y(plan.goal)) < 15 || (cut && Math.abs(Y(v) - Y(plan.now)) < 15)) continue;   // leave room for the price tags
    scEl('text', { x: W - AX + 8, y: Y(v) + 4, class: 'fl-ax' }, svg).textContent = scK(v);
  }
  ws.forEach(function(w, i){ scEl('line', { x1: X(i), x2: X(i), y1: TOP - 6, y2: TOP + PH }, grid); });
  scEl('line', { x1: W - AX, x2: W - AX, y1: 0, y2: H, class: 'fl-edge' }, svg);
  // Ticker header: how much a week Rome's plan frees up (big when there's room).
  var head = cut ? '−' + money(plan.saved) + '/wk' : 'On track', sub = cut ? money(plan.saved * 52) + ' a year back' : '';
  var hv = scEl('text', { x: 10, y: big ? 30 : 22, class: 'pc-hd pc-v' + (big ? '' : ' sm') }, svg); hv.textContent = head;
  var hx = 10 + scTW(hv, head.length * (big ? 14 : 9.5)) + 10;
  if(cut){
    var pc = '−' + pct(plan.saved / Math.max(1, plan.now) * 100, 0), chip = scEl('g', { class: 'pc-chip', transform: 'translate(' + hx + ',' + (big ? 23 : 17) + ')' }, svg);
    scEl('rect', { x: 0, y: -10, width: 10, height: 20, rx: 10 }, chip); var ct = scEl('text', { x: 0, y: 4 }, chip); ct.textContent = pc;
    var cwid = scTW(ct, pc.length * 7) + 16; chip.firstChild.setAttribute('width', cwid); ct.setAttribute('x', cwid / 2);
    hx += cwid + 10;
  }
  // "Rome's plan · $5,040 a year back": on its own line when there's room, else beside the number if it fits.
  var ht = scEl('text', { x: big ? 10 : hx, y: big ? 50 : 22, class: 'pc-sub' }, svg);
  scEl('tspan', {}, ht).textContent = W < 420 && !big ? '' : 'Rome\'s plan' + (cut ? ' · ' : '');
  if(cut) scEl('tspan', { class: 'pc-gold' }, ht).textContent = W < 420 && !big ? money(plan.saved * 52) + '/yr' : sub;
  if(!big && hx + scTW(ht, 0) > W - AX - 6) ht.remove();
  // Price tags on the right: where you are now, and Rome's goal.
  function tag(v, cls, text){
    var g = scEl('g', { class: 'pc-tag ' + cls, transform: 'translate(' + (W - AX + 1) + ',' + Y(v) + ')' }, svg);
    scEl('path', { d: 'M0 0L7-10H' + (AX - 4) + 'V10H7Z' }, g); scEl('text', { x: (AX + 3) / 2, y: 4 }, g).textContent = text;
  }
  if(cut){ scEl('line', { x1: X(0), x2: W - AX, y1: Y(plan.now), y2: Y(plan.now), class: 'pc-nowl' }, svg); }
  scEl('line', { x1: 0, x2: W - AX, y1: Y(plan.goal), y2: Y(plan.goal), class: 'pc-goal' }, svg);
  // The glow under the line.
  var area = 'M' + ws.map(function(w, i){ return X(i).toFixed(1) + ',' + Y(w.v).toFixed(1); }).join('L') + 'L' + X(n - 1).toFixed(1) + ',' + (TOP + PH) + 'L' + X(0).toFixed(1) + ',' + (TOP + PH) + 'Z';
  scEl('path', { d: area, fill: url('l'), mask: url('m'), class: animate && !reduce ? 'pc-area' : '' }, svg);
  // Week candles: shiny green when spending goes down; "Now" is a glowing dot.
  ws.forEach(function(w, i){
    var x = X(i), st = w.n === 0 ? nowSt : w.hold ? 'hold' : 'good', g = scEl('g', { class: 'dp-c fl-c pc-c st-' + st, 'data-n': w.n }, svg);
    if(w.n === 0){
      scEl('circle', { cx: x, cy: Y(w.v), r: 6, fill: nowCol, class: 'pc-pulse' }, g);
      scEl('circle', { cx: x, cy: Y(w.v), r: 6.5, class: 'body', style: 'fill:' + nowCol + ';filter:drop-shadow(0 0 7px ' + nowCol + ')' }, g);
    } else {
      var y1 = Y(Math.max(w.open, w.v)), y2 = Y(Math.min(w.open, w.v));
      var body = scEl('rect', { x: x - bw / 2, y: y1, width: bw, height: Math.max(3, y2 - y1), rx: Math.min(5, bw / 4), class: 'body' }, g);
      if(!w.hold) body.style.fill = url('b');
      if(animate && !reduce){ body.style.animationDelay = (i * 90) + 'ms'; g.classList.add('grow', 'down'); }
    }
    scEl('text', { x: x, y: TOP + PH + 16, class: 'fl-x' }, svg).textContent = w.n === 0 ? 'Now' : (cw < 46 ? 'W' : 'Wk ') + w.n;
    // Icon under each candle, so the colour is never the only signal (✓ = spending down or on track).
    var ist = st === 'hold' ? 'good' : st, ic = scEl('g', { class: 'fl-ic ' + ist, transform: 'translate(' + x + ',' + (H - 12) + ')' }, svg);
    scEl('circle', { r: 7.5 }, ic); scEl('text', { y: 3.5 }, ic).textContent = STATUS[ist].icon;
  });
  // Trend line through each week's close, ending at Rome's goal, with a live dot at the end.
  var pts = ws.map(function(w, i){ return X(i).toFixed(1) + ',' + Y(w.v).toFixed(1); }).join(' ');
  var path = scEl('polyline', { points: pts, class: 'fl-trend pc-line', pathLength: 1, style: 'stroke:' + url('l') }, svg);
  if(animate && !reduce) path.classList.add('draw');
  var ex = X(n - 1), ey = Y(ws[n - 1].v);
  scEl('circle', { cx: ex, cy: ey, r: 5, fill: '#22d3ee', class: 'pc-pulse' }, svg);
  scEl('circle', { cx: ex, cy: ey, r: 5, class: 'pc-end' }, svg);
  // What each week cuts, under its candle.
  ws.forEach(function(w, i){
    if(!w.r) return;
    // Under the candle if there's room above the week labels, else just above it.
    var name = SC_SHORT[w.r.name] || w.r.name, py = Y(w.v) + 19;
    if(py + 10 > TOP + PH - 2) py = Y(w.open) - 15;
    if(py - 10 < TOP - 12) return;
    var g = scEl('g', { class: 'pc-pill', transform: 'translate(' + X(i) + ',' + py + ')' }, svg);
    var r = scEl('rect', { y: -10, height: 20, rx: 10 }, g), t = scEl('text', { y: 4 }, g);
    t.textContent = '−' + money(w.cut) + ' ' + name; var pw = scTW(t, t.textContent.length * 6.4) + 16;
    if(pw > cw - 6){ t.textContent = '−' + money(w.cut); pw = scTW(t, t.textContent.length * 6.4) + 16; }
    if(pw > cw - 2){ g.remove(); return; }
    r.setAttribute('x', -pw / 2); r.setAttribute('width', pw);
    if(animate && !reduce) g.style.animationDelay = (600 + i * 90) + 'ms';
  });
  if(cut) tag(plan.now, nowSt === 'bad' ? 'bad' : 'now', scK(plan.now));
  tag(plan.goal, 'good', scK(plan.goal));
  // Buttons over each week for touch, keyboard and screen readers.
  ws.forEach(function(w, i){
    var b = document.createElement('button'); b.type = 'button'; b.className = 'fl-hit';
    b.style.left = (X(i) - cw / 2) + 'px'; b.style.width = cw + 'px'; b.style.top = TOP + 'px'; b.style.height = PH + 'px';
    var info = dpLine(w, plan, d); b.setAttribute('aria-label', 'Rome, ' + info.t + ': ' + info.l);
    var pick = function(){ dpShow(w, plan, d); };
    b.addEventListener('click', pick); b.addEventListener('focus', pick); b.addEventListener('pointerenter', function(e){ if(e.pointerType === 'mouse') pick(); });
    box.appendChild(b);
  });
  dpShow(ws[cut ? 1 : 0], plan, d);
}
// Redraw only when the blocks area itself changes size (not when the detail text below changes).
if(!scRO) window.addEventListener('resize', function(){ drawTree(false); });


// "See the full breakdown": hand this browser's numbers to the budget dashboard (stays on this device).
(function(){
  if(!$('f-spend')) return;
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('#s-full, [data-handoff]'); if(!a) return;
    var h = {}; ['income','housing','bills','food','transport','eat','shop','subs','fun','save'].forEach(function(k){ h[k] = pos('s-' + k); });
    try{ localStorage.setItem('sharp-budget-handoff', JSON.stringify(h)); }catch(x){}
  });
})();

// Phone view of the home page: one panel at a time so nothing needs scrolling.
Array.prototype.forEach.call(document.querySelectorAll('[data-sctab]'), function(b){
  b.addEventListener('click', function(){
    var box = document.querySelector('.sc-first'); if(!box) return;
    box.setAttribute('data-view', b.getAttribute('data-sctab'));
    Array.prototype.forEach.call(document.querySelectorAll('[data-sctab]'), function(x){ x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
  });
});

/* ================= IDEA CHECK ================= */
wire('f-idea', function(){
  var price = pos('i-price'), cost = pos('i-cost'), fixed = pos('i-fixed'), goal = pos('i-goal'), per = price - cost;
  if(per <= 0){
    $('i-out').innerHTML = result('Customers needed each month', 'Never', [['Each sale loses', money(-per, 2)]], '<b>Doesn\'t add up yet.</b> Each sale costs more than it earns, so more customers means bigger losses. Raise the price or cut the cost per sale.');
    return;
  }
  var need = Math.ceil((fixed + goal) / per), be = Math.ceil(fixed / per), day = need / 30, margin = per / price * 100, v;
  if(day <= 3) v = '<b>Doable on paper.</b> About ' + (day < 1 ? 'one sale every ' + Math.round(1 / day) + ' days' : day.toFixed(1) + ' sales a day') + '. Next question: will strangers actually pay ' + money(price) + '? Prove that before you build more.';
  else if(day <= 20) v = '<b>Possible, but it\'s a real business.</b> ' + Math.round(day) + ' sales a day takes steady marketing. Test whether a higher price still sells; it cuts this number fast.';
  else v = '<b>That\'s a lot of sales for one person.</b> ' + Math.round(day).toLocaleString() + ' a day needs serious traffic or a team. Raise the price, cut costs, or sell something bigger.';
  if(margin < 30) v += ' Your margin is thin (' + pct(margin, 0) + '), so small cost increases will hurt.';
  $('i-out').innerHTML = result('Customers needed each month', need.toLocaleString(), [
    ['Per day', day < 10 ? day.toFixed(1) : Math.round(day).toLocaleString()], ['Each sale keeps', money(per, 2)], ['Break-even (bills only)', be.toLocaleString() + ' a month'], ['Margin', pct(margin, 0)]
  ], v);
});

/* ================= MONEY PLAN ================= */
function monthName(k){ var d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + k); return d.toLocaleDateString(undefined, { month: 'short', year: 'numeric' }); }
function round5(v){ return Math.round(v / 5) * 5; }
// Month-by-month: safety fund first, then high-interest debt, then full emergency fund, then the business fund.
function simulate(A, o){
  var cash = o.saved, debt = o.debt, biz = 0, done = {}, m;
  for(m = 0; m <= 600; m++){
    if(done.starter == null && cash >= o.starter) done.starter = m;
    if(done.debt == null && debt <= 0.5) done.debt = m;
    if(done.full == null && done.starter != null && done.debt != null && cash >= o.full) done.full = m;
    if(done.goal == null && done.full != null && biz >= o.goal) done.goal = m;
    if(done.goal != null) break;
    var avail = A;
    if(debt > 0){ debt = debt * (1 + o.r) - o.min; if(debt < 0){ avail += -debt; debt = 0; } } else avail += o.min;
    if(avail <= 0) continue;
    var put;
    if(cash < o.starter){ put = Math.min(avail, o.starter - cash); cash += put; avail -= put; }
    if(avail > 0 && debt > 0){ put = Math.min(avail, debt); debt -= put; avail -= put; }
    if(avail > 0 && cash < o.full){ put = Math.min(avail, o.full - cash); cash += put; avail -= put; }
    if(avail > 0 && biz < o.goal){ put = Math.min(avail, o.goal - biz); biz += put; avail -= put; }
  }
  return done;
}
wire('f-mplan', function(){
  var inc = pos('m-income'), housing = pos('m-housing'), must = housing + pos('m-bills') + pos('m-food') + pos('m-transport');
  var WANT = [['m-eat', 'Eating out'], ['m-shop', 'Shopping'], ['m-fun', 'Fun & hobbies'], ['m-subs', 'Subscriptions']];
  var wants = WANT.reduce(function(a, w){ return a + pos(w[0]); }, 0);
  var rate = pos('m-rate'), min = pos('m-min'), debtBal = pos('m-debt'), high = debtBal > 0 && rate >= 8;
  var steady = !$('m-steady') || $('m-steady').value !== 'irregular';
  var free = inc - must - wants - min, p = function(x){ return inc > 0 ? x / inc * 100 : 0; };
  var o = { saved: pos('m-saved'), debt: high ? debtBal : 0, r: rate / 100 / 12, min: high ? min : 0, starter: must, full: must * (steady ? 3 : 6), goal: pos('m-goal') };
  var out = $('m-out');
  if(inc <= 0){ out.innerHTML = result('Your money plan', '—', [], 'Enter your monthly take-home pay to start.'); return; }

  // What to stop or cut
  var tight = high || o.saved < must, target = inc * (tight ? .2 : .3), cut = Math.max(0, wants - target), cuts = [];
  if(free < 0) cuts.push('<b>You spend ' + money(-free) + ' a month more than you earn.</b> This comes first: nothing else works until it\'s fixed.');
  if(cut >= 5){
    var parts = WANT.filter(function(w){ return pos(w[0]) > 0; }).map(function(w){ return w[1] + ' −' + money(round5(pos(w[0]) / wants * cut)); });
    cuts.push('<b>Trim nice-to-haves by ' + money(round5(cut)) + ' a month</b>, to ' + (tight ? '20%' : '30%') + ' of your pay' + (tight ? ' until your safety fund is built and high-interest debt is gone' : '') + ': ' + parts.join(', ') + '.');
  }
  if(high) cuts.push('<b>Stop putting new spending on the ' + rate + '% debt.</b> Pay with money you already have until it\'s paid off.');
  if(pos('m-subs') > 0) cuts.push('<b>Cancel any subscription you haven\'t used in the last 30 days.</b> Check your bank statement; most people find at least one.');
  if(p(housing) > 40) cuts.push('<b>Housing is ' + pct(p(housing), 0) + ' of your pay.</b> It\'s the hardest cost to change but the biggest. At your next lease, look at a cheaper place or a roommate.');
  if(p(pos('m-transport')) > 15) cuts.push('<b>Transport is ' + pct(p(pos('m-transport')), 0) + ' of your pay.</b> Check car payment, insurance and fuel; it\'s often the second-biggest leak.');
  if(debtBal > 0 && !high) cuts.push('Your debt\'s rate is under 8%, so keep paying the minimum and don\'t rush it. Building savings matters more. (8% is a common rule of thumb, not a law.)');
  if(!cuts.length) cuts.push('<b>Nothing big to cut.</b> Your spending is inside the usual guides. Keep it that way as your pay grows.');

  var A = free + (cut >= 5 ? round5(cut) : 0);
  var html = result('Money to put to work each month', money(Math.max(0, A)), [
    [PAY_NAME, money(inc)], ['Must-pays', money(must) + ' · ' + pct(p(must), 0)], ['Nice-to-haves', money(wants) + ' · ' + pct(p(wants), 0)], ['Debt minimums', money(min)]
  ], A > 0 ? (cut >= 5 ? 'That includes the ' + money(round5(cut)) + ' freed up by the cuts below.' : '') : '<b>No money left to plan with.</b> Make the cuts below first.');

  // What to spend on, and when
  var steps = [];
  function when(m){ return m == null ? 'Not within 50 years at this rate' : m === 0 ? 'Done already' : 'By ' + monthName(m) + ' · ' + m + (m === 1 ? ' month' : ' months'); }
  steps.push(['Every payday, first', 'Must-pays and minimum payments: ' + money(must + min) + ' a month.', 'Now, every month']);
  if(A > 0){
    var d = simulate(A, o), base = free > 0 && free < A ? simulate(free, o) : null;
    steps.push(['Starter safety fund: ' + money(o.starter), 'One month of must-pays, so a surprise bill doesn\'t go on a card.', when(d.starter)]);
    if(high) steps.push(['Pay off the ' + rate + '% debt: ' + money(debtBal), 'High interest costs more than almost any investment earns. Every extra dollar here is a guaranteed return.', when(d.debt)]);
    steps.push(['Full emergency fund: ' + money(o.full), (steady ? '3' : '6') + ' months of must-pays' + (steady ? '' : ', because irregular income needs a bigger cushion') + '. Keep it in a separate savings account.', when(d.full)]);
    if(o.goal > 0) steps.push(['Business fund: ' + money(o.goal), 'Money to start your business without borrowing.', when(d.goal)]);
    var last = o.goal > 0 ? d.goal : d.full;
    steps.push(['Then: invest for the long term', 'About ' + money(A + (high ? min : 0)) + ' a month. The Investing lesson explains the basics.', last == null ? '—' : 'From ' + monthName(last)]);
    var lastBase = base ? (o.goal > 0 ? base.goal : base.full) : null;
    if(base && last != null) html += '<p class="mp-note">' + (lastBase == null ? 'Without the cuts, this plan doesn\'t finish within 50 years.' : 'Without the cuts it takes ' + lastBase + ' months instead of ' + last + '.') + '</p>';
  }
  html += '<h3 class="mp-h">Spend on this, in this order</h3><ol class="mp-steps">' + steps.map(function(s){ return '<li><b>' + s[0] + '</b><span>' + s[1] + '</span><em>' + s[2] + '</em></li>'; }).join('') + '</ol>';
  html += '<h3 class="mp-h">Stop or cut</h3><ul class="mp-cuts">' + cuts.map(function(c){ return '<li>' + c + '</li>'; }).join('') + '</ul>';
  out.innerHTML = html;
});

/* ================= AI AT WORK ================= */
wire('f-aisave', function(){
  var before = pos('as-before'), after = pos('as-after'), rate = pos('as-rate'), cost = pos('as-cost');
  var hrs = (before - after) * 52 / 12, value = hrs * rate, net = value - cost, v;
  if(before <= 0) v = 'Enter how long the task took without AI.';
  else if(hrs <= 0) v = '<b>AI isn\'t saving time here.</b> Checking and fixing take as long as doing it yourself. Try a better prompt or a different task.';
  else if(net <= 0) v = '<b>It saves time, but costs more than that time is worth.</b> Cut the tool or use it for more tasks.';
  else v = '<b>Worth it.</b> AI gives you back about ' + Math.round(hrs) + ' hours a month. Decide now what you\'ll do with them, or they turn into more email.';
  $('as-out').innerHTML = result('Value saved each month, after the AI bill', money(net), [
    ['Hours saved a month', hrs.toFixed(1)], ['Value of that time', money(value)], ['AI cost', money(cost)]
  ], v);
});

wire('f-aicost', function(){
  var subs = pos('ac-subs'), use = pos('ac-usage'), cust = pos('ac-cust'), price = pos('ac-price'), unused = Math.min(pos('ac-unused'), subs);
  var total = subs + use, per = cust > 0 ? total / cust : 0, share = price > 0 ? per / price * 100 : 0, v;
  if(cust <= 0) v = 'Enter how many customers you have a month.';
  else if(share > 20) v = '<b>AI eats ' + pct(share, 0) + ' of each sale.</b> That\'s a lot. Cut unused tools, set spending limits, or raise your price.';
  else if(share > 10) v = '<b>Watch it.</b> AI costs ' + pct(share, 0) + ' of each sale. Set a monthly spending limit with each AI provider so one big job can\'t surprise you.';
  else v = '<b>Healthy.</b> AI is ' + pct(share, 0) + ' of each sale. Keep a monthly limit on pay-per-use tools anyway.';
  if(unused > 0) v += ' Cancelling unused subscriptions saves ' + money(unused * 12) + ' a year.';
  $('ac-out').innerHTML = result('AI cost per customer', money(per, 2), [
    ['Total AI cost a month', money(total)], ['Share of each sale', pct(share, 0)], ['Wasted on unused tools a year', money(unused * 12)]
  ], v);
});

// Before-you-paste check: runs only on this device. Results are shown with textContent only.
var PC_RULES = [
  ['Email addresses', /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[EMAIL]'],
  ['Passwords or API keys', /\b(?:sk|pk|rk)[-_][A-Za-z0-9_-]{16,}\b|\b(?:password|passcode|pwd)\s*[:=]\s*\S+/gi, '[SECRET]'],
  ['Card numbers', /\b(?:\d[ -]?){13,19}\b/g, '[CARD]', function(m){ var d = m.replace(/\D/g, ''), sum = 0; for(var i = 0; i < d.length; i++){ var n = +d[d.length - 1 - i]; if(i % 2){ n *= 2; if(n > 9) n -= 9; } sum += n; } return d.length >= 13 && sum % 10 === 0; }],
  ['ID numbers (like SSNs)', /\b\d{3}-\d{2}-\d{4}\b/g, '[ID]'],
  ['Phone numbers', /(?:\+?\d{1,3}[ .-]?)?\(?\d{3}\)?[ .-]?\d{3}[ .-]?\d{4}\b/g, '[PHONE]']
];
function pcCheck(){
  var text = $('pc-text').value, clean = text, found = [], out = $('pc-out');
  PC_RULES.forEach(function(r){
    var n = 0;
    clean = clean.replace(r[1], function(m){ if(r[3] && !r[3](m)) return m; n++; return r[2]; });
    if(n) found.push([r[0], n]);
  });
  out.textContent = '';
  var k = document.createElement('div'); k.className = 'k'; k.textContent = text.trim() ? (found.length ? 'Found private info' : 'Nothing obvious found') : 'Paste some text to check it'; out.appendChild(k);
  if(!text.trim()) return clean;
  if(found.length){
    var ul = document.createElement('ul'); ul.className = 'pc-list';
    found.forEach(function(f){ var li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('span'); a.textContent = f[0]; b.textContent = f[1]; li.appendChild(a); li.appendChild(b); ul.appendChild(li); });
    out.appendChild(ul);
  }
  var p = document.createElement('p'); p.className = 'fine'; p.textContent = found.length ? 'Cleaned copy (private info replaced):' : 'No emails, phone, card or ID numbers, or keys found. Still read it: names, addresses and money details can\'t all be caught automatically.'; out.appendChild(p);
  if(found.length){ var pre = document.createElement('div'); pre.className = 'pc-clean'; pre.textContent = clean; out.appendChild(pre); }
  return clean;
}
if($('f-paste')){
  $('pc-text').addEventListener('input', pcCheck); pcCheck();
  $('f-paste').addEventListener('submit', function(e){ e.preventDefault(); });
  $('pc-clear').addEventListener('click', function(){ $('pc-text').value = ''; pcCheck(); });
  $('pc-copy').addEventListener('click', function(){
    var t = pcCheck(), btn = this;
    function done(ok){ btn.textContent = ok ? 'Copied ✓' : 'Select the text and copy it'; setTimeout(function(){ btn.textContent = 'Copy cleaned text'; }, 1800); }
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function(){ done(true); }, function(){ done(false); }); else done(false);
  });
}

// Prompt library: saved on this device only (localStorage). Rendered with textContent only.
var PR_KEY = 'sharp-prompts', DAY = 86400000;
function prLoad(){ try{ var v = JSON.parse(localStorage.getItem(PR_KEY) || '[]'); return Array.isArray(v) ? v : []; }catch(e){ return []; } }
function prSave(list){ try{ localStorage.setItem(PR_KEY, JSON.stringify(list)); return true; }catch(e){ return false; } }
function prCopy(text, btn, label){
  function done(ok){ btn.textContent = ok ? 'Copied ✓' : 'Select and copy'; setTimeout(function(){ btn.textContent = label; }, 1600); }
  if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function(){ done(true); }, function(){ done(false); }); else done(false);
}
function prRender(){
  var list = prLoad(), box = $('pr-list'); box.textContent = '';
  var k = document.createElement('div'); k.className = 'k'; k.textContent = list.length ? 'Your prompts (' + list.length + ')' : 'No prompts saved yet'; box.appendChild(k);
  if(!list.length){ var e = document.createElement('p'); e.className = 'fine'; e.textContent = 'Save your first prompt on the left. It stays on this device only.'; box.appendChild(e); return; }
  list.forEach(function(item, i){
    var d = document.createElement('div'); d.className = 'pr-item';
    var h = document.createElement('h3'); h.textContent = item.name; d.appendChild(h);
    var pre = document.createElement('pre'); pre.textContent = item.text; d.appendChild(pre);
    var row = document.createElement('div'); row.className = 'row';
    var age = Math.floor((Date.now() - (item.tested || 0)) / DAY), st = document.createElement('span');
    st.className = age > 30 ? 'pr-old' : 'pr-ok'; st.textContent = age > 30 ? '! Last tested ' + age + ' days ago. Test it again.' : 'Tested ' + (age === 0 ? 'today' : age + (age === 1 ? ' day ago' : ' days ago'));
    var c = document.createElement('button'); c.type = 'button'; c.className = 'btn sm'; c.textContent = 'Copy';
    c.addEventListener('click', function(){ prCopy(item.text, c, 'Copy'); });
    var t = document.createElement('button'); t.type = 'button'; t.className = 'btn sm ghost'; t.textContent = 'I tested it today';
    t.addEventListener('click', function(){ var l = prLoad(); if(l[i]){ l[i].tested = Date.now(); prSave(l); prRender(); } });
    var x = document.createElement('button'); x.type = 'button'; x.className = 'btn sm ghost'; x.textContent = 'Delete';
    x.addEventListener('click', function(){ var l = prLoad(); l.splice(i, 1); prSave(l); prRender(); });
    row.appendChild(c); row.appendChild(t); row.appendChild(x); row.appendChild(st); d.appendChild(row); box.appendChild(d);
  });
}
if($('f-prompts')){
  $('f-prompts').addEventListener('submit', function(e){ e.preventDefault(); });
  $('pr-save').addEventListener('click', function(){
    var name = txt('pr-name'), text = txt('pr-text'), msg = $('pr-msg');
    if(!name || !text){ msg.textContent = 'Add a name and the prompt first.'; return; }
    var list = prLoad(); list.unshift({ name: name.slice(0, 80), text: text.slice(0, 4000), tested: Date.now() });
    if(!prSave(list.slice(0, 100))){ msg.textContent = 'Couldn\'t save: your browser is blocking storage (private mode?).'; return; }
    $('pr-name').value = ''; $('pr-text').value = ''; msg.textContent = 'Saved on this device.'; prRender();
  });
  $('pr-copyall').addEventListener('click', function(){
    var all = prLoad().map(function(p){ return p.name + '\n' + p.text; }).join('\n\n---\n\n');
    prCopy(all || 'No prompts saved yet.', this, 'Copy all prompts');
  });
  prRender();
}

/* ================= BUSINESS PLAN & PRICING ================= */
var PLAN_FIELDS = [
  ['pl-name', 'Business'], ['pl-problem', 'The problem'], ['pl-customer', 'Who it\'s for'], ['pl-solution', 'What I sell'],
  ['pl-why', 'Why me'], ['pl-price', 'Price'], ['pl-channels', 'How customers find me'], ['pl-costs', 'Costs'],
  ['pl-goal', '90-day goal'], ['pl-risk', 'Biggest risk and how I\'ll test it']
];
function buildPlan(){
  var out = $('pl-out'); if(!out) return;
  out.textContent = '';
  var any = false;
  PLAN_FIELDS.forEach(function(f){
    var v = txt(f[0]); if(!v) return; any = true;
    if(f[0] === 'pl-name'){ var h = document.createElement('h3'); h.textContent = v + ': one-page plan'; h.style.marginTop = '0'; out.appendChild(h); return; }
    var hh = document.createElement('h3'); hh.textContent = f[1]; out.appendChild(hh);
    var p = document.createElement('p'); p.textContent = v; out.appendChild(p);
  });
  if(!any){ var e = document.createElement('p'); e.className = 'fine'; e.textContent = 'Fill in the boxes and your plan appears here.'; out.appendChild(e); }
  try{ var d = {}; PLAN_FIELDS.forEach(function(f){ d[f[0]] = txt(f[0]); }); localStorage.setItem('sharp-plan', JSON.stringify(d)); }catch(e){}
}
if($('f-plan')){
  try{ var saved = JSON.parse(localStorage.getItem('sharp-plan') || 'null'); if(saved) PLAN_FIELDS.forEach(function(f){ if(saved[f[0]] && $(f[0])) $(f[0]).value = saved[f[0]]; }); }catch(e){}
  wire('f-plan', buildPlan);
  $('pl-copy').addEventListener('click', function(){
    var lines = []; PLAN_FIELDS.forEach(function(f){ var v = txt(f[0]); if(v) lines.push(f[0] === 'pl-name' ? v.toUpperCase() + ': ONE-PAGE PLAN' : f[1] + ':\n' + v); });
    var text = lines.join('\n\n'), btn = this;
    function done(ok){ btn.textContent = ok ? 'Copied ✓' : 'Select the text and copy it'; setTimeout(function(){ btn.textContent = 'Copy plan'; }, 1800); }
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function(){ done(true); }, function(){ done(false); }); else done(false);
  });
  $('pl-clear').addEventListener('click', function(){ PLAN_FIELDS.forEach(function(f){ $(f[0]).value = ''; }); buildPlan(); });
}

wire('f-price', function(){
  var cost = pos('pr-cost'), m = Math.min(95, pos('pr-margin')) / 100, comp = pos('pr-comp');
  var price = m < 1 ? cost / (1 - m) : 0, markup = cost > 0 ? (price - cost) / cost * 100 : 0;
  var v = '';
  if(comp > 0){
    var diff = (price - comp) / comp * 100;
    v = Math.abs(diff) < 5 ? 'That\'s right around the competition (' + money(comp, 2) + ').'
      : diff > 0 ? 'That\'s <b>' + pct(diff, 0) + ' above</b> the competitor at ' + money(comp, 2) + '. You need a clear reason to be worth more: better quality, faster, more personal.'
      : 'That\'s <b>' + pct(-diff, 0) + ' below</b> the competitor at ' + money(comp, 2) + '. You may be leaving money on the table; most new businesses underprice.';
  }
  $('pr-out').innerHTML = result('Price for a ' + pct(m * 100, 0) + ' margin', money(price, 2), [
    ['Profit per sale', money(price - cost, 2)], ['Markup on cost', pct(markup, 0)]
  ], v);
});

wire('f-pnl', function(){
  var units = pos('pn-units'), price = pos('pn-price'), cost = pos('pn-cost'), fixed = pos('pn-rent') + pos('pn-soft') + pos('pn-mkt') + pos('pn-pay'), tax = pos('pn-tax') / 100;
  var rev = units * price, cogs = units * cost, gross = rev - cogs, op = gross - fixed, taxes = op > 0 ? op * tax : 0, net = op - taxes;
  var gm = rev > 0 ? gross / rev * 100 : 0, nm = rev > 0 ? net / rev * 100 : 0;
  $('pn-out').innerHTML = result('Net profit per month', money(net), [
    ['Revenue', money(rev)], ['Cost of goods', money(cogs)], ['Gross profit', money(gross) + ' · ' + pct(gm, 0)], ['Fixed costs', money(fixed)],
    ['Tax (estimate)', money(taxes)], ['Net margin', pct(nm, 0)], ['Net profit per year', money(net * 12)]
  ], net < 0 ? '<b>Losing money.</b> At this price and cost you need ' + (price - cost > 0 ? Math.ceil(fixed / (price - cost)).toLocaleString() + ' units a month to break even.' : 'a price above your cost per unit first.') : '');
});

/* ================= NEGOTIATION PREP ================= */
var SCRIPTS = {
  salary:   { open: 'Thank you, I\'m excited about this role. Based on the market and what I bring, I was expecting {anchor}. Is there flexibility on base?', low: 'I appreciate it. That\'s below what similar roles pay. What would it take to get closer to {target}?', close: 'If we can do {target}, I\'m ready to accept today.', walk: 'I\'ve thought about it carefully, and I can\'t go below {walk}. If that doesn\'t work, I understand, and I\'d love to stay in touch.' },
  buying:   { open: 'I\'m ready to buy this week, and I\'m comparing options. I can do {anchor} today.', low: 'That\'s more than I can do. If you can get to {target}, we can sign today.', close: 'At {target}, we have a deal.', walk: '{walk} is the most I can pay. If that doesn\'t work, I\'ll go with my other option, no hard feelings.' },
  selling:  { open: 'For this scope, the price is {anchor}. That covers [the result they get].', low: 'I understand. Rather than cut the price, we could reduce the scope to fit your budget. Which part matters most to you?', close: 'At {target} with the scope we agreed, I can start [date].', walk: 'Below {walk} I can\'t do the work properly, so I\'d rather pass than do it badly.' },
  rent:     { open: 'I\'ve been a reliable tenant and I\'d like to stay. Similar places nearby are listed around {anchor}. Could we keep it there if I sign a longer lease?', low: 'I understand costs go up. Could we meet at {target} with a 12-month lease?', close: 'At {target}, I\'ll sign the renewal this week.', walk: 'Above {walk} it makes more sense for me to move, which I\'d rather avoid.' },
  supplier: { open: 'We\'re looking for a long-term supplier. At our volume we\'d expect around {anchor} per unit.', low: 'That\'s above what we\'re seeing elsewhere. If you can do {target}, we can commit to [volume / length].', close: 'At {target} with those terms, let\'s put it in writing.', walk: 'Above {walk} the numbers don\'t work for us, so we\'d go with another supplier.' },
  other:    { open: 'Based on what I\'ve seen, I\'m proposing {anchor}.', low: 'That\'s further apart than I expected. How did you arrive at that number?', close: 'If we can agree on {target}, I\'m ready to move forward.', walk: 'I can\'t go past {walk}. If that doesn\'t work, I understand.' }
};
function negPlan(){
  var out = $('ng-out'); if(!out) return;
  var type = $('ng-type').value, dir = $('ng-dir').value; // 'up' = you want a higher number, 'down' = lower
  var target = pos('ng-target'), walk = pos('ng-walk'), theirs = pos('ng-theirs');
  var batna = txt('ng-batna'), trade = txt('ng-trade'), ask = txt('ng-ask');
  out.textContent = '';
  function sec(title){ var h = document.createElement('h3'); h.textContent = title; out.appendChild(h); }
  function para(t, cls){ var p = document.createElement('p'); if(cls) p.className = cls; p.textContent = t; out.appendChild(p); return p; }
  function list(items){ var ul = document.createElement('ul'); items.forEach(function(i){ var li = document.createElement('li'); li.textContent = i; ul.appendChild(li); }); out.appendChild(ul); }

  if(!target || !walk){ para('Enter your target and your walk-away point to get a plan.', 'fine'); return; }
  var up = dir === 'up', bad = up ? walk > target : walk < target;
  if(bad){ para(up ? 'Your walk-away point is above your target. Your walk-away should be the lowest you\'d accept, below your target.' : 'Your walk-away point is below your target. When you\'re paying, your walk-away is the most you\'d pay, above your target.', 'fine'); return; }

  var gap = Math.abs(target - walk), anchor = up ? target + Math.max(gap * .5, target * .05) : Math.max(0, target - Math.max(gap * .5, target * .05));
  var f = function(v){ return money(Math.round(v)); };
  var stepTotal = Math.abs(anchor - target), steps = [.5, .3, .2].map(function(s, i, a){ var moved = a.slice(0, i + 1).reduce(function(x, y){ return x + y; }, 0) * stepTotal; return up ? anchor - moved : anchor + moved; });

  sec('1. Your numbers');
  list(['Opening offer: ' + f(anchor) + ' (ambitious, but have a reason ready)', 'Target: ' + f(target), 'Walk-away: ' + f(walk) + '. Decide now; don\'t change it in the room.']);
  if(theirs){
    var overlap = up ? theirs - walk : walk - theirs;
    para(overlap >= 0 ? 'Deal zone: there\'s about ' + f(overlap) + ' of overlap between their likely limit (' + f(theirs) + ') and your walk-away. A deal is possible.' : 'Warning: their likely limit (' + f(theirs) + ') is past your walk-away. On price alone there\'s no deal, so change the deal: terms, timing, scope or extras.');
  }
  sec('2. Your alternative (BATNA)');
  para(batna ? 'If this fails, you will: ' + batna + '. The better this is, the calmer you can be. Improve it before the conversation if you can.' : 'You haven\'t written one. This is your biggest weakness: without a real alternative, you can\'t walk away. Find one before you negotiate.');
  sec('3. Concessions, in shrinking steps');
  list(steps.map(function(s, i){ return 'Move ' + (i + 1) + ': ' + f(s) + (i === 2 ? ' (your target; stop here unless they trade something)' : ''); }));
  para('Never move twice in a row without them moving. Each step is smaller than the last, which signals you\'re near your limit.', 'fine');
  if(trade || ask){
    sec('4. Trade, don\'t give');
    if(trade) para('Cheap for you, valuable to them: ' + trade);
    if(ask) para('Ask for in return: ' + ask);
    para('Wording: "If you can do [their ask], I can do [your offer]."', 'fine');
  }
  var s = SCRIPTS[type] || SCRIPTS.other;
  var fill = function(t){ return t.replace('{anchor}', f(anchor)).replace('{target}', f(target)).replace('{walk}', f(walk)); };
  sec((trade || ask ? '5' : '4') + '. What to say');
  [['Opening', s.open], ['If they lowball you', s.low], ['Closing', s.close], ['Walking away', s.walk]].forEach(function(r){
    var p = document.createElement('p'); var b = document.createElement('strong'); b.textContent = r[0] + ': '; p.appendChild(b); p.appendChild(document.createTextNode('"' + fill(r[1]) + '"')); out.appendChild(p);
  });
  para('After you make an offer, stop talking. Silence is pressure on them, not you.', 'fine');
}
wire('f-neg', negPlan);
var dirSel = $('ng-dir');
var typeSel = $('ng-type');
if(typeSel && dirSel) typeSel.addEventListener('change', function(){
  var d = { salary: 'up', selling: 'up', buying: 'down', rent: 'down', supplier: 'down' }[this.value];
  if(d && dirSel.value !== d){ dirSel.value = d; dirSel.dispatchEvent(new Event('change', { bubbles: true })); }
});
if(dirSel) dirSel.addEventListener('change', function(){
  var lbl = $('ng-walk-label'); if(lbl) lbl.firstChild.nodeValue = this.value === 'up' ? 'Walk-away: the lowest you\'d accept ($)' : 'Walk-away: the most you\'d pay ($)';
});
})();

/* ================= INVESTOR PRESSURE DRILL ================= */
(function(){
  if(!document.getElementById('drill')) return;
  function $(id){ return document.getElementById(id); }
  var Q = [
    ['Numbers','What\'s your monthly revenue, and how fast is it growing?','Do you know your numbers, and is there momentum?','Exact number, growth rate, time period: "$4,200 last month, up 18% a month for four months."','Rounding up, or quoting a forecast as if it were real.'],
    ['Numbers','How much runway do you have?','When do you run out of money, and how desperate are you?','Months, then the plan: "Seven months at our current burn. This round takes us to 20 months and break-even."','Not knowing. Runway = cash ÷ monthly burn; know it cold.'],
    ['Numbers','What does it cost you to win a customer?','Can you grow without burning cash?','CAC, LTV and payback: "About $40 to win, worth $160 over a year, paid back in three months."','"We don\'t really track that yet."'],
    ['Market','How big is the market?','Can this become big enough to matter?','Build it bottom-up: number of real customers × what each pays per year.','"If we get just 1% of a $50 billion market…" Top-down guesses sound lazy.'],
    ['Competition','Who are your competitors?','Do you understand the alternatives, and why you win?','Name two or three, including "doing nothing", then one clear difference.','"We have no competition." Everyone does.'],
    ['Competition','What stops a big company from copying you?','What\'s your real edge?','Something specific: focus on a niche, speed, customer relationships, data, or know-how.','"They won\'t bother." Hope isn\'t a strategy.'],
    ['Team','Why are you the right person to build this?','Will you get through the hard parts?','One relevant experience plus one proof you get things done.','A generic list of strengths with no evidence.'],
    ['Team','What\'s the hardest thing you\'ve dealt with in this business so far?','How do you handle setbacks?','A short story: the problem, what you did, the result, what you learned.','Pretending nothing has gone wrong.'],
    ['Risk','What\'s the biggest risk to this business?','Are you honest and self-aware?','Name a real risk, then how you\'re testing or reducing it.','"There isn\'t really one."'],
    ['Risk','Why hasn\'t someone done this already?','Is there a hidden reason this fails?','What changed recently (why now), or what you know that others don\'t.','"Nobody thought of it." Usually someone did.'],
    ['Money','How much are you raising, and what will you do with it?','Have you planned how money becomes results?','Amount, two or three uses with rough shares, the milestone it reaches, and the runway it buys.','"We\'ll use it to grow." Too vague.'],
    ['Money','What valuation are you looking for?','Are you reasonable and informed?','A range with a reason (comparable companies, traction), or invite their view while stating your priorities.','A big number you can\'t explain.'],
    ['Customers','Why do customers choose you?','Is there real demand, in customers\' own words?','Quote a real customer and give one specific result they got.','Listing features instead of customer reasons.'],
    ['Customers','How many customers have left, and why?','Do people stay, and are you honest about churn?','The number, the main reason, and what you changed.','Hiding it. They\'ll find out in due diligence.'],
    ['Pressure','This seems like a small idea. Why should we care?','Can you think big and stay calm when challenged?','Agree it starts small, then show the path from this niche to a bigger market.','Getting defensive or overselling.'],
    ['Pressure','Your numbers look weak. Convince me.','Can you face facts without panicking?','Agree on the facts, show the trend or what you learned, and say what changes next.','Arguing with the data.'],
    ['Pressure','Other investors passed. Why?','Do you learn from feedback?','The honest reason, and what you changed because of it.','Blaming the investors.'],
    ['Plan','Where will you be in 18 months?','Is there a concrete plan?','Two or three measurable milestones: customers, revenue, a key hire or launch.','Vague dreams with no numbers.'],
    ['Plan','What happens if you don\'t raise this money?','Are you desperate, or do you have a plan B?','A real plan B: slower growth funded by revenue. It shows you\'re not desperate.','"We\'d have to shut down." It hands them all the power.'],
    ['Plan','Why now?','Is the timing right?','What changed in the world, technology or customer behaviour that makes this work now.','"Because I\'m ready." Investors care about the market\'s timing.']
  ];
  var cat = $('dr-cat'), time = $('dr-time'), qEl = $('dr-q'), chip = $('dr-chip'), clock = $('dr-clock'), reveal = $('dr-reveal');
  var startBtn = $('dr-start'), showBtn = $('dr-show'), nextBtn = $('dr-next');
  var tally = { nailed: 0, shaky: 0, again: 0 }, deck = [], cur = null, timer = null, left = 0;
  var cats = ['All'].concat(Q.map(function(q){ return q[0]; }).filter(function(c, i, a){ return a.indexOf(c) === i; }));
  cats.forEach(function(c){ var o = document.createElement('option'); o.value = c; o.textContent = c === 'All' ? 'All topics' : c; cat.appendChild(o); });
  function shuffle(a){ for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function build(){ deck = shuffle(Q.filter(function(q){ return cat.value === 'All' || q[0] === cat.value; }).slice()); }
  function stop(){ clearInterval(timer); timer = null; startBtn.textContent = 'Start timer'; }
  function fmt(s){ return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function next(){
    stop(); if(!deck.length) build();
    cur = deck.shift();
    chip.textContent = cur[0]; qEl.textContent = cur[1];
    left = parseInt(time.value, 10); clock.textContent = fmt(left); clock.className = 'dr-clock';
    reveal.hidden = true; showBtn.hidden = false;
  }
  startBtn.addEventListener('click', function(){
    if(timer){ stop(); return; }
    if(left <= 0) left = parseInt(time.value, 10);
    startBtn.textContent = 'Pause';
    timer = setInterval(function(){
      left--; clock.textContent = fmt(Math.max(0, left));
      if(left <= 10) clock.className = 'dr-clock low';
      if(left <= 0){ stop(); clock.textContent = 'Time\'s up'; showAnswer(); }
    }, 1000);
  });
  function showAnswer(){
    $('dr-real').textContent = cur[2]; $('dr-shape').textContent = cur[3]; $('dr-trap').textContent = cur[4];
    reveal.hidden = false; showBtn.hidden = true;
  }
  showBtn.addEventListener('click', function(){ stop(); showAnswer(); });
  nextBtn.addEventListener('click', next);
  cat.addEventListener('change', function(){ build(); next(); });
  time.addEventListener('change', function(){ stop(); left = parseInt(time.value, 10); clock.textContent = fmt(left); clock.className = 'dr-clock'; });
  Array.prototype.forEach.call(document.querySelectorAll('[data-rate]'), function(b){
    b.addEventListener('click', function(){
      var r = b.getAttribute('data-rate'); tally[r]++;
      if(r !== 'nailed' && cur) deck.splice(Math.min(deck.length, 3), 0, cur);
      $('dr-tally').textContent = 'This session: ' + tally.nailed + ' nailed · ' + tally.shaky + ' shaky · ' + tally.again + ' to practise again';
      next();
    });
  });
  build(); next();
})();

/* ---------- Tools page: search and topic filter ---------- */
(function(){
  var q = document.getElementById('tool-q'); if(!q) return;
  var cards = Array.prototype.slice.call(document.querySelectorAll('.tool-card'));
  var btns = Array.prototype.slice.call(document.querySelectorAll('.tool-cat'));
  var none = document.getElementById('tool-none'), count = document.getElementById('tool-n'), cat = 'all';
  // Everyday words people search for, mapped to the words used on the cards.
  var ALSO = { price:'pricing', prices:'pricing', pitch:'investor', pitches:'investor', save:'savings', saving:'savings', spend:'spending', spending:'budget', invest:'million', investing:'million', rich:'million', earn:'earn', business:'business',
    ads:'ad', advert:'ad', customer:'customers', deal:'negotiation', deals:'negotiation', loan:'loan', debt:'card payoff', profit:'profit', startup:'startup', chatgpt:'ai', interest:'compound' };
  function words(s){ return s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean); }
  function apply(){
    var ws = words(q.value), shown = 0;
    cards.forEach(function(c){
      var text = c.textContent.toLowerCase();
      var okText = ws.every(function(w){ return text.indexOf(w) > -1 || (ALSO[w] && text.indexOf(ALSO[w]) > -1); });
      var ok = okText && (cat === 'all' || c.getAttribute('data-cat') === cat);
      c.hidden = !ok; if(ok) shown++;
    });
    // Hide a group (Earn / Keep / Grow / Grow your business) when none of its tools match.
    Array.prototype.forEach.call(document.querySelectorAll('.tool-group'), function(g){ g.hidden = !g.querySelector('.tool-card:not([hidden])'); });
    none.hidden = shown > 0;
    count.textContent = (ws.length || cat !== 'all') ? 'Showing ' + shown + ' of ' + cards.length : '';
  }
  btns.forEach(function(b){ b.addEventListener('click', function(){
    cat = b.getAttribute('data-cat'); btns.forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); apply();
  }); });
  q.addEventListener('input', apply);
  apply();
})();
