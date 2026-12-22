/* Home page (rebuilt 2026-12-22): the plan card (3 pills, money kept, time bought back, goal bar, one tip; no chart), the goal with one weekly check-in, "Welcome back", the plan link,
   the weekly calendar reminder, the coach's starter questions and the teachers section.
   Everything is saved on this device only (localStorage 'sharp-home': {nums:{teen,college,adult}, goal:{k,t,s}, logs:[{w,v}], last}).
   Nothing here is sent to us. The plan link keeps its numbers after the # sign, which browsers never send to a server.
   Loaded after who.js (which fills the example or saved numbers) and tools.js (the plan). textContent only. */
(function(){
"use strict";
var $ = function(id){ return document.getElementById(id); };
if(!$('g-form')) return;
var H = window.SharpHome, S = H.data, KIND = { car: 5000, pay: 500, college: 3000, fund: 1000, own: 1000 };
var FIELDS = H.fields, WEEK = 7 * 864e5;
function save(){ try{ localStorage.setItem('sharp-home', JSON.stringify(S)); }catch(e){} }
function usd(n){ return '$' + Math.round(n).toLocaleString('en-US'); }
function num(id, max){ var v = parseFloat($(id).value); return isFinite(v) && v >= 0 ? Math.min(v, max || 1e6) : 0; }
// Weeks run Monday to Sunday, in the visitor's own time. A plain count, so new year needs no special case.
function weekNo(d){ var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); return Math.floor((Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()) / 864e5 + 3) / 7); }
var NOW = weekNo(new Date());

/* ---------- the 3 starting points: switch in place, nothing reloads ---------- */
var PILLS = [].slice.call(document.querySelectorAll('[data-preset]'));
function mark(){ PILLS.forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-preset') === H.preset)); }); }
PILLS.forEach(function(b){
  b.addEventListener('click', function(){
    var k = b.getAttribute('data-preset'); if(k === H.preset) return;
    try{ localStorage.setItem('sharp-preset', k); localStorage.setItem('sharp-in-app', '1'); }catch(e){}
    window.SharpWho.set(k === 'teen' ? 'teen' : 'adult');   // the rest of the app has two versions: college uses the 18+ one
    H.load(k); mark(); if(!S.goal) setGoal(first());
    $('f-spend').dispatchEvent(new Event('input', { bubbles: true }));   // tools.js works out the plan again
    draw(); card(true); slice();
    $('c-live').textContent = $('c-goal').textContent + '. ' + $('c-when').textContent + ' ' + $('c-tip').textContent;
  });
});
mark();
// The first screen's picture: a price cut into the hours of work behind it (price divided by pay an hour, from the same pay as the plan).
var CUTS = [].slice.call(document.querySelectorAll('[data-cut]')), cutNow = CUTS[0];
function slice(play){
  var a = cutNow.getAttribute('data-cut').split('|'), P = window.SharpPlanNow && window.SharpPlanNow(), pay = P ? P.pay : 15, h = +(a[0] / pay).toFixed(1);
  $('ct-m').textContent = '$' + a[0]; $('ct-n').textContent = a[1]; $('ct-h').textContent = h + (h === 1 ? ' hour' : ' hours');
  $('ct-w').textContent = 'Example prices, at $' + +pay.toFixed(2) + ' an hour.';
  CUTS.forEach(function(b){ b.setAttribute('aria-pressed', String(b === cutNow)); });
  if(play) $('ct').classList.toggle('again');   // runs the cut again
}
CUTS.forEach(function(b){ b.addEventListener('click', function(){ if(b === cutNow) return; cutNow = b; slice(true); }); });
var menu = document.querySelector('.hn-m'); if(menu) document.addEventListener('click', function(e){ if(menu.open && (!menu.contains(e.target) || e.target.tagName === 'A')) menu.open = false; });
// Keep the visitor's own numbers, separately for each preset.
$('f-spend').addEventListener('input', function(e){
  if(!e.isTrusted && !window.__sharpTest) return;
  var o = {}; FIELDS.forEach(function(f){ o[f] = Math.min(1e6, Math.max(0, parseFloat($('s-' + f).value) || 0)); });
  S.nums = S.nums || {}; S.nums[H.preset] = o; H.mine = true; save(); draw(); card();
  $('s-src').textContent = 'Your numbers.';
});

/* ---------- goal + weekly check-in ---------- */
function first(){ return H.preset === 'teen' ? { k: 'car', t: 5000, s: 0 } : H.preset === 'college' ? { k: 'college', t: 3000, s: 0 } : { k: 'fund', t: 10000, s: 0 }; }
var G;
function setGoal(g){ G = g; $('g-kind').value = KIND[G.k] ? G.k : 'own'; $('g-target').value = G.t; $('g-start').value = G.s; }
setGoal(S.goal || first());
var logs = S.logs = Array.isArray(S.logs) ? S.logs.filter(function(l){ return l && isFinite(l.w) && isFinite(l.v) && l.v >= 0; }).slice(-520) : [];
function added(){ return logs.reduce(function(a, l){ return a + l.v; }, 0); }
function row(){ var n = 0, w = NOW; if(!logs.some(function(l){ return l.w === w; })) w--; while(logs.some(function(l){ return l.w === w; })){ n++; w--; } return n; }
// What goes toward the goal each month: now, and with the plan's cuts. Overspending eats into saving first.
function rates(){
  var P = window.SharpPlanNow && window.SharpPlanNow(), sv = num('s-save') + (P ? Math.min(0, P.left) : 0);
  return { P: P, now: Math.max(0, sv), plan: Math.max(0, sv + (P ? P.cut : 0)) };
}
function months(n){ return n < 24 ? n + (n === 1 ? ' month' : ' months') : (n % 12 ? 'over ' : '') + Math.floor(n / 12) + ' years'; }
function draw(){
  var got = G.s + added(), left = Math.max(0, G.t - got), R = rates(), rate = Math.round(R.now), done = G.t > 0 && got >= G.t, pct = G.t > 0 ? Math.min(100, got / G.t * 100) : 0;
  $('g-num').textContent = done ? 'You reached ' + usd(G.t) + '!' : usd(got) + ' of ' + usd(G.t);
  $('g-bar').firstChild.style.width = pct.toFixed(1) + '%'; $('g-bar').setAttribute('aria-label', Math.floor(pct) + '% of your goal');
  var n = row(), mo = function(r){ var m = Math.ceil(left / r); return m + (m === 1 ? ' month' : ' months'); }, cut = Math.round(R.plan) - rate;
  $('g-when').textContent = (done ? 'Pick your next goal whenever you like.' : rate + cut <= 0 ? 'Put a number in Saving above to see how long it could take.' :
    (rate > 0 ? 'About ' + mo(rate) + ' to go at ' + usd(rate) + ' a month.' : '') + (cut >= 5 ? ' Save the plan\'s cuts too (' + usd(rate + cut) + ' a month) and it\'s about ' + mo(rate + cut) + '.' : '') + ' Estimates.') +
    (n >= 2 ? ' ' + n + ' weekly check-ins in a row.' : '');
  var now = logs.filter(function(l){ return l.w === NOW; })[0];
  $('g-week-l').textContent = now ? 'This week: ' + usd(now.v) + '. Change it ($)' : 'Saved this week ($)';
}
// The plan card. Every number is worked out from the boxes below with the same plan, never made up:
// money kept = the plan's cuts over its first year; time = that money divided by pay an hour, spread over 52 weeks;
// the bar = where the goal would be in 12 months; the tip = the plan's biggest cut and how much sooner that alone gets there.
var shown = { kept: 0, time: 0 }, raf = 0, STILL = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function put(k, t){ $('c-kept').textContent = (k > 0 ? '+' : '') + (k >= 1e6 ? '$' + +(k / 1e6).toFixed(1) + 'M' : k >= 1e5 ? '$' + Math.round(k / 1000) + 'k' : usd(k)); $('c-time').textContent = (t > 0 ? '+' : '') + (t >= 10 ? Math.round(t).toLocaleString('en-US') : +t.toFixed(1)); $('c-time-u').textContent = (+t.toFixed(1) === 1 ? 'hr' : 'hrs') + ' / wk'; shown = { kept: k, time: t }; }
function card(play){
  var R = rates(), P = R.P, got = G.s + added(), left = Math.max(0, G.t - got), cut = P && P.cut >= 1;
  var kept = !P ? 0 : cut ? Math.round(P.year) : Math.round(R.now * 12), time = P ? kept / P.pay / 52 : 0, year = got + R.plan * 12, pc = Math.max(0, Math.min(100, year / G.t * 100)), n = R.plan > 0 ? Math.ceil(left / R.plan) : Infinity;
  $('c-kept-l').textContent = cut || !P ? 'Money kept' : 'You already save';
  $('c-goal').textContent = { car: H.preset === 'adult' ? 'Car' : 'First car', pay: 'First $500 saved', college: 'College buffer', fund: 'Emergency fund', own: 'My goal' }[KIND[G.k] ? G.k : 'own'];
  $('c-amt').textContent = usd(G.t) + ' goal';
  $('c-bar').firstChild.style.width = pc.toFixed(1) + '%'; $('c-bar').setAttribute('aria-label', Math.floor(pc) + '% of the goal in 12 months');
  $('c-when').textContent = left <= 0 ? 'Goal reached. Pick your next one.' : !P ? 'Add the money you get to see this.' : n <= 12 ? 'There in about ' + months(n) + '.' : Math.floor(pc) + '% there in 12 months.';
  var f = P && P.first, t = $('c-tip'), wk = function(v){ return v > 0 && v < 1 ? 'under $1' : usd(v); };
  if(!P) t.textContent = 'Type the money you get a month below.';
  else if(!f) t.textContent = P.left < 0 ? 'You spend more than you earn. Earn more, or cut the biggest cost first.' : 'You\'re inside every guide. Move what\'s left to savings on payday.';
  else {
    var sv = num('s-save') + Math.min(0, P.left), a = Math.max(0, sv), b = Math.max(0, sv + f.month), s = left > 0 && a > 0 ? Math.ceil(left / a) - Math.ceil(left / b) : 0;
    t.textContent = f.name + ': ' + wk(f.to) + ' a week, not ' + wk(f.from) + (s >= 1 ? ' → reach your goal ' + (s < 24 ? 'about ' : '') + months(s) + ' sooner.' : ' → ' + usd(f.month) + ' a month back.');
  }
  $('c-note').textContent = (H.mine ? 'Your numbers' : window.SharpDemoNums ? 'From your demo' : 'Example numbers') + ', estimates if you follow the plan. Time is work hours at $' + (P ? +P.pay.toFixed(2) : 15) + ' an hour.';
  cancelAnimationFrame(raf);
  if(!play || STILL || document.hidden){ put(kept, time); return; }
  var k0 = shown.kept, t0 = shown.time, st = 0;
  raf = requestAnimationFrame(function go(now){ st = st || now; var x = Math.min(1, (now - st) / 480), e = 1 - Math.pow(1 - x, 3); put(k0 + (kept - k0) * e, t0 + (time - t0) * e); if(x < 1) raf = requestAnimationFrame(go); else put(kept, time); });
}
function keepGoal(){ G.k = $('g-kind').value; G.t = Math.max(1, num('g-target') || 1); G.s = num('g-start'); S.goal = G; save(); draw(); card(); }
$('g-kind').addEventListener('change', function(){ $('g-target').value = $('g-kind').value === 'fund' && H.preset === 'adult' ? 10000 : KIND[$('g-kind').value]; keepGoal(); });
$('g-target').addEventListener('input', keepGoal); $('g-start').addEventListener('input', keepGoal);
$('g-form').addEventListener('submit', function(e){
  e.preventDefault();
  var raw = $('g-week').value.trim(), v = parseFloat(raw), msg = $('g-msg');
  if(raw === '' || !isFinite(v) || v < 0 || v > 1e5){ msg.textContent = 'Type what you saved this week, like 25. Zero is fine too.'; $('g-week').focus(); return; }
  var before = G.s + added(); v = Math.round(v * 100) / 100;
  logs = S.logs = logs.filter(function(l){ return l.w !== NOW; }); logs.push({ w: NOW, v: v });
  S.goal = G; save(); draw(); card(); $('g-week').value = '';
  var got = G.s + added(), left = Math.max(0, G.t - got);
  msg.textContent = left <= 0 ? 'Goal reached. Nice work!' : v > 0 ? 'Saved. ' + usd(left) + ' to go.' : 'Checked in. Next week is a fresh start.';
  if(left <= 0 && before < G.t && window.SharpPop) window.SharpPop($('g-num'), { n: 14, big: true, say: 'Goal reached!' });
});
draw(); card(); slice();

/* ---------- welcome back ---------- */
(function(){
  var used = S.goal || S.nums || logs.length; if(!used) return;
  var t = $('h-back-t'), sum = added(), name = ''; try{ name = String((JSON.parse(localStorage.getItem('sharp-cherry-me') || '{}') || {}).name || '').slice(0, 20); }catch(e){}
  var add = function(tag, x){ var e = document.createElement(tag); e.textContent = x; t.appendChild(e); };
  add('span', 'Welcome back' + (name ? ', ' + name : ''));
  if(sum > 0){ add('span', ': you\'re '); add('b', usd(sum) + ' closer'); add('span', ' to your goal.'); }
  else add('span', '. Your numbers are saved.');
  if(logs.some(function(l){ return l.w === NOW; })) $('h-back-a').textContent = 'See my goal →';
  if(H.kept) add('span', ' This device already had a plan, so the link didn\'t change it.');
  $('h-back').hidden = false;
})();

/* ---------- take the plan with you ---------- */
function copy(text, el, ok){
  var old = function(){
    var a = document.createElement('textarea'); a.value = text; a.readOnly = true; a.style.cssText = 'position:fixed;top:0;left:-9999px;font-size:16px'; document.body.appendChild(a); a.select();
    var y = false; try{ y = document.execCommand('copy'); }catch(e){} document.body.removeChild(a); el.textContent = y ? ok : 'Couldn\'t copy it. Here it is: ' + text;
  };
  if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function(){ el.textContent = ok; }, old); else old();
}
function planLink(){
  var a = [H.preset, KIND[G.k] ? G.k : 'own', G.t, Math.round((G.s + added()) * 100) / 100].concat(FIELDS.map(function(f){ return num('s-' + f); }));
  return 'https://sharpbasics.com/?home#plan=' + a.join('_');
}
$('g-link').addEventListener('click', function(){ copy(planLink(), $('g-msg'), 'Copied. Open the link on any device to see this plan, or bookmark it.'); });
$('g-cal').addEventListener('click', function(){
  var z = function(n){ return ('0' + n).slice(-2); }, d = new Date(Date.now() + WEEK), day = d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate());
  var stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sharp Basics//Weekly check-in//EN', 'BEGIN:VEVENT', 'UID:' + stamp + '@sharpbasics.com', 'DTSTAMP:' + stamp,
    'DTSTART:' + day + 'T170000', 'DURATION:PT5M', 'RRULE:FREQ=WEEKLY', 'SUMMARY:Sharp: weekly money check-in', 'DESCRIPTION:Add what you saved this week: https://sharpbasics.com/?home#goal',
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Weekly money check-in', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
  var a = document.createElement('a'), u = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.href = u; a.download = 'sharp-weekly-check-in.ics';
  document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(function(){ URL.revokeObjectURL(u); }, 4000);
  $('g-msg').textContent = 'Open the file to add a 5-minute reminder every week. Delete it any time.';
});

/* ---------- starter questions: opens the typed coach and asks ---------- */
[].forEach.call(document.querySelectorAll('[data-ask]'), function(b){
  b.addEventListener('click', function(){
    var q = b.getAttribute('data-ask'), n = 0;
    (function go(){ if(window.SharpCherry && window.SharpCherry.ask) window.SharpCherry.ask(q); else if(n++ < 40) setTimeout(go, 100); })();
  });
});

/* ---------- teachers and youth programs ---------- */
$('e-copy').addEventListener('click', function(){ copy('https://sharpbasics.com/?home', $('e-msg'), 'Copied: sharpbasics.com/?home. It opens straight on this page.'); });
var mail = window.NP_CONFIG && window.NP_CONFIG.CONTACT_EMAIL;
if(mail) $('e-pilot').href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Free Sharp Basics pilot') + '&body=' + encodeURIComponent('Hi Sharp Basics,\n\nI\'d like to try Sharp with my students.\n\nSchool or program:\nAges:\nAbout how many students:\nWhen:\n');
// The Educator & Pilot Guide: the owner's own Cloudflare widget, loaded only when this section is near the screen.
// data-api sends its questions to Sharp's brain server, whose answers match the privacy policy (functions/_lib/educator.js).
var box = $('edu-guide'), cfg = window.NP_CONFIG || {}, loaded = false;
function guide(){
  if(loaded || !cfg.EDUCATOR || !cfg.EDUCATOR.widget) return; loaded = true;
  var s = document.createElement('script'); s.src = cfg.EDUCATOR.widget; s.setAttribute('data-agent-id', cfg.EDUCATOR.agentId); s.setAttribute('data-mode', 'inline'); s.setAttribute('data-target', '#edu-guide');
  if(cfg.CHERRY_API) s.setAttribute('data-api', String(cfg.CHERRY_API).replace(/\/$/, '') + '/educator');
  s.onload = function(){ var w = $('edu-wait'); w.textContent = 'AI can be wrong. What you type here is sent to Cloudflare\'s AI to answer. Please leave out student names.';
    box.appendChild(w); var p = box.querySelector('.sbe-panel'); if(p) p.setAttribute('role', 'region'); };
  s.onerror = function(){ $('edu-wait').textContent = 'The AI guide couldn\'t load. Email us instead: ' + (mail || 'see the About page') + '.'; };
  document.body.appendChild(s);
}
if('IntersectionObserver' in window){ var io = new IntersectionObserver(function(es){ if(es.some(function(x){ return x.isIntersecting; })){ io.disconnect(); guide(); } }, { rootMargin: '300px' }); io.observe(box); } else guide();
})();
