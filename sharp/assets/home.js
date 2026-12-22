/* Home page (rebuilt 2026-12-22): the 3 presets, the goal with one weekly check-in, "Welcome back", the plan link,
   the weekly calendar reminder, the coach's starter questions and the teachers section.
   Everything is saved on this device only (localStorage 'sharp-home': {nums:{teen,college,adult}, goal:{k,t,s}, logs:[{w,v}], last}).
   Nothing here is sent to us. The plan link keeps its numbers after the # sign, which browsers never send to a server.
   Loaded after who.js (which fills the example or saved numbers) and tools.js (the chart). textContent only. */
(function(){
"use strict";
var $ = function(id){ return document.getElementById(id); };
if(!$('g-form')) return;
var H = window.SharpHome, S = H.data, KIND = { car: 5000, pay: 500, college: 2000, fund: 1000, own: 1000 };
var FIELDS = H.fields, WEEK = 7 * 864e5;
function save(){ try{ localStorage.setItem('sharp-home', JSON.stringify(S)); }catch(e){} }
function usd(n){ return '$' + Math.round(n).toLocaleString('en-US'); }
function num(id, max){ var v = parseFloat($(id).value); return isFinite(v) && v >= 0 ? Math.min(v, max || 1e6) : 0; }
// Weeks run Monday to Sunday, in the visitor's own time. A plain count, so new year needs no special case.
function weekNo(d){ var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); return Math.floor((Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()) / 864e5 + 3) / 7); }
var NOW = weekNo(new Date());

/* ---------- presets ---------- */
[].forEach.call(document.querySelectorAll('[data-preset]'), function(b){
  var k = b.getAttribute('data-preset'); b.setAttribute('aria-pressed', String(k === H.preset));
  b.addEventListener('click', function(){
    if(k === H.preset) return;
    try{ localStorage.setItem('sharp-preset', k); localStorage.setItem('sharp-in-app', '1'); }catch(e){}
    window.SharpWho.set(k === 'teen' ? 'teen' : 'adult');   // the rest of the app has two versions: college uses the 18+ one
    location.reload();
  });
});
// Keep the visitor's own numbers, separately for each preset.
$('f-spend').addEventListener('input', function(e){
  if(!e.isTrusted && !window.__sharpTest) return;
  var o = {}; FIELDS.forEach(function(f){ o[f] = Math.min(1e6, Math.max(0, parseFloat($('s-' + f).value) || 0)); });
  S.nums = S.nums || {}; S.nums[H.preset] = o; save(); draw();
  $('s-src').textContent = 'Your numbers.';
});

/* ---------- goal + weekly check-in ---------- */
var G = S.goal || { k: H.preset === 'teen' ? 'car' : H.preset === 'college' ? 'college' : 'fund', t: H.preset === 'teen' ? 5000 : H.preset === 'college' ? 2000 : 1000, s: 0 };
var logs = S.logs = Array.isArray(S.logs) ? S.logs.filter(function(l){ return l && isFinite(l.w) && isFinite(l.v) && l.v >= 0; }).slice(-520) : [];
$('g-kind').value = KIND[G.k] ? G.k : 'own'; $('g-target').value = G.t; $('g-start').value = G.s;
function added(){ return logs.reduce(function(a, l){ return a + l.v; }, 0); }
function row(){ var n = 0, w = NOW; if(!logs.some(function(l){ return l.w === w; })) w--; while(logs.some(function(l){ return l.w === w; })){ n++; w--; } return n; }
function draw(){
  var got = G.s + added(), left = Math.max(0, G.t - got), rate = num('s-save'), done = G.t > 0 && got >= G.t, pct = G.t > 0 ? Math.min(100, got / G.t * 100) : 0;
  $('g-num').textContent = done ? 'You reached ' + usd(G.t) + '!' : usd(got) + ' of ' + usd(G.t);
  $('g-bar').firstChild.style.width = pct.toFixed(1) + '%'; $('g-bar').setAttribute('aria-label', Math.floor(pct) + '% of your goal');
  var n = row(), mo = function(r){ var m = Math.ceil(left / r); return m + (m === 1 ? ' month' : ' months'); }, cut = window.SharpCut ? Math.round(window.SharpCut()) : 0;
  $('g-when').textContent = (done ? 'Pick your next goal whenever you like.' : rate + cut <= 0 ? 'Put a number in Saving above to see how long it could take.' :
    (rate > 0 ? 'About ' + mo(rate) + ' to go at ' + usd(rate) + ' a month.' : '') + (cut >= 5 ? ' Save the plan\'s cuts too (' + usd(rate + cut) + ' a month) and it\'s about ' + mo(rate + cut) + '.' : '') + ' Estimates.') +
    (n >= 2 ? ' ' + n + ' weekly check-ins in a row.' : '');
  var now = logs.filter(function(l){ return l.w === NOW; })[0];
  $('g-week-l').textContent = now ? 'This week: ' + usd(now.v) + '. Change it ($)' : 'Saved this week ($)';
}
function keepGoal(){ G.k = $('g-kind').value; G.t = Math.max(1, num('g-target') || 1); G.s = num('g-start'); S.goal = G; save(); draw(); }
$('g-kind').addEventListener('change', function(){ $('g-target').value = KIND[$('g-kind').value]; keepGoal(); });
$('g-target').addEventListener('input', keepGoal); $('g-start').addEventListener('input', keepGoal);
$('g-form').addEventListener('submit', function(e){
  e.preventDefault();
  var raw = $('g-week').value.trim(), v = parseFloat(raw), msg = $('g-msg');
  if(raw === '' || !isFinite(v) || v < 0 || v > 1e5){ msg.textContent = 'Type what you saved this week, like 25. Zero is fine too.'; $('g-week').focus(); return; }
  var before = G.s + added(); v = Math.round(v * 100) / 100;
  logs = S.logs = logs.filter(function(l){ return l.w !== NOW; }); logs.push({ w: NOW, v: v });
  S.goal = G; save(); draw(); $('g-week').value = '';
  var got = G.s + added(), left = Math.max(0, G.t - got);
  msg.textContent = left <= 0 ? 'Goal reached. Nice work!' : v > 0 ? 'Saved. ' + usd(left) + ' to go.' : 'Checked in. Next week is a fresh start.';
  if(left <= 0 && before < G.t && window.SharpPop) window.SharpPop($('g-num'), { n: 14, big: true, say: 'Goal reached!' });
});
draw();

/* ---------- welcome back ---------- */
(function(){
  var used = S.goal || S.nums || logs.length; if(!used) return;
  var t = $('h-back-t'), sum = added(), name = ''; try{ name = String((JSON.parse(localStorage.getItem('sharp-cherry-me') || '{}') || {}).name || '').slice(0, 20); }catch(e){}
  var add = function(tag, x){ var e = document.createElement(tag); e.textContent = x; t.appendChild(e); };
  add('span', 'Welcome back' + (name ? ', ' + name : ''));
  if(sum > 0){ add('span', ': you\'re '); add('b', usd(sum) + ' closer'); add('span', ' to your goal.'); }
  else add('span', '. Your numbers are saved. ' + (logs.length ? '' : 'Add your first weekly check-in.'));
  if(logs.some(function(l){ return l.w === NOW; })) $('h-back').querySelector('a').textContent = 'See my goal →';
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
