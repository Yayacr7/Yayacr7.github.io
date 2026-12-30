/* Runs on every page.
   1) Shows the AI helpers (anything marked data-ai) only when the server says they're switched on.
   2) Adds the Ask Rome agent button (assets/agent.js) to the page once the AI is on.
   3) Adds the Rome voice button (assets/voice.js; the Type | Talk coach window).
   4) Home: when Rome remembers you (saved on this device only), a small line under "Hi, I'm Rome." says your name and progress.
   5) Registers the service worker (sw.js), so Sharp can be added to the home screen and works offline.
   6) Gold coins at real wins: window.SharpPop(element, {n, big, say}) bursts a few little gold coins (assets/rome-pop.svg) from an element
      (best reply, quiz passed, money logged, goal hit). Decoration only; one still coin when less motion is asked for. */
(function(){
"use strict";
var root = document.documentElement;
// A random code for this browser, so daily limits count each device on its own (classmates on one school Wi-Fi each get
// their own). It says nothing about you; the server only ever sees it mixed into a scrambled daily code.
(function(){ var d = ''; try{ d = localStorage.getItem('sharp-device') || '';
  if(!/^[A-Za-z0-9-]{16,64}$/.test(d)){ d = (window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + '-' + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)).slice(0, 40); localStorage.setItem('sharp-device', d); }
}catch(e){} window.SharpDevice = /^[A-Za-z0-9-]{16,64}$/.test(d) ? d : ''; })();
var me = document.currentScript && document.currentScript.src;
var base = me ? me.replace(/assets\/shell\.js(\?.*)?$/, '') : '/';
// Remember the answer for this visit so the AI parts don't flicker on every page.
var known = null; try{ known = sessionStorage.getItem('sharp-ai'); }catch(e){}
var agentAdded = false;
function agent(){
  if(agentAdded || !document.body) return; agentAdded = true;
  var s = document.createElement('script'); s.src = base + 'assets/agent.js'; s.defer = true; document.body.appendChild(s);
}
function ready(fn){ if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }
// Where the AI lives: this site's own /api/, or Rome's brain server (CHERRY_API in config.js) when the site's is off.
// AI pages call window.SharpAPI + 'api/...'.
var brain = null; try{ brain = sessionStorage.getItem('sharp-api'); }catch(e){}
window.SharpAPI = brain || base;
if(known === '1'){ root.classList.add('ai-on'); ready(agent); }
function status(api){
  return fetch(api + 'api/status', { credentials: 'same-origin' })
    .then(function(r){ return r.ok ? r.json() : { ai: false }; })
    .then(function(s){ return !!(s && s.ai); }, function(){ return false; });
}
var cfgP = null;
function config(){
  if(window.NP_CONFIG) return Promise.resolve(window.NP_CONFIG);
  return cfgP || (cfgP = new Promise(function(ok){ var s = document.createElement('script'); s.src = base + 'config.js'; s.onload = function(){ ok(window.NP_CONFIG || {}); }; s.onerror = function(){ ok({}); }; document.head.appendChild(s); }));
}
// Accounts are on only when config.js has the Supabase URL + anon key. Until then, Sign in / Free trial / Create account
// ([data-needs-accounts]) stay hidden so nobody hits a "coming soon" wall; [data-no-accounts] shows instead.
(function(){
  var a = null; try{ a = sessionStorage.getItem('sharp-acct'); }catch(e){}
  if(a === '1') root.classList.add('accounts-on');
  config().then(function(c){
    var on = !!(c && c.AUTH && c.AUTH.supabaseUrl && c.AUTH.supabaseAnonKey);
    root.classList.toggle('accounts-on', on);
    try{ sessionStorage.setItem('sharp-acct', on ? '1' : '0'); }catch(e){}
  });
})();
if(window.fetch) status(base).then(function(on){
  if(on) return base;
  return config().then(function(c){
    var api = c && c.CHERRY_API ? String(c.CHERRY_API).replace(/\/?$/, '/') : '';
    return api && /^https:\/\//.test(api) ? status(api).then(function(ok){ return ok ? api : null; }) : null;
  });
}).then(function(api){
  var on = !!api; if(api) window.SharpAPI = api;
  root.classList.toggle('ai-on', on);
  try{ sessionStorage.setItem('sharp-ai', on ? '1' : '0'); if(api && api !== base) sessionStorage.setItem('sharp-api', api); else sessionStorage.removeItem('sharp-api'); }catch(e){}
  if(on) ready(agent);
});
ready(function(){ var v = document.createElement('script'); v.src = base + 'assets/voice.js'; v.defer = true; document.body.appendChild(v); });
if('serviceWorker' in navigator && window.isSecureContext){
  window.addEventListener('load', function(){ navigator.serviceWorker.register(base + 'sw.js', { updateViaCache: 'none' }).then(function(reg){
    // Left open for days (or on the home screen): look for a newer version when it's opened again.
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) reg.update().catch(function(){}); });
  }).catch(function(){}); });
}
// Gold coins at a real win.
var popCss = false;
window.SharpPop = function(from, o){
  o = o || {}; if(!document.body) return;
  if(!popCss){
    popCss = true; var css = document.createElement('style');
    css.textContent = '.sp-box{position:fixed;inset:0;pointer-events:none;z-index:2147483000;overflow:hidden}' +
      '.sp-box i{position:absolute;background:url(' + base + 'assets/rome-pop.svg) center/contain no-repeat;filter:drop-shadow(0 4px 8px rgba(0,0,0,.45));animation:spPop 1s cubic-bezier(.15,.75,.35,1) both}' +
      '@keyframes spPop{0%{transform:translate(-50%,-50%) scale(.3);opacity:0}12%{opacity:1}55%{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(1) rotate(var(--r));opacity:1}' +
      '100%{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy) + 80px)) scale(.8) rotate(calc(var(--r) * 1.7));opacity:0}}' +
      '.sp-box b{position:absolute;padding:7px 16px;border-radius:999px;background:#0a2530;border:1px solid #22d3ee;color:#ecfeff;font:800 1rem/1.2 var(--f-display,system-ui),sans-serif;white-space:nowrap;box-shadow:0 0 34px -6px rgba(34,211,238,.85);animation:spSay 1.8s ease both}' +
      '@keyframes spSay{0%{opacity:0;transform:translate(-50%,-20%) scale(.8)}14%{opacity:1;transform:translate(-50%,-120%) scale(1.04)}24%{transform:translate(-50%,-120%) scale(1)}78%{opacity:1;transform:translate(-50%,-140%)}100%{opacity:0;transform:translate(-50%,-165%)}}' +
      '@keyframes spStill{0%,100%{opacity:0;transform:translate(-50%,-150%)}20%,80%{opacity:1;transform:translate(-50%,-150%)}}' +
      '@media (prefers-reduced-motion:reduce){.sp-box i,.sp-box b{animation:spStill 1.6s ease both}}';
    document.head.appendChild(css);
  }
  var r = from && from.getBoundingClientRect ? from.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
  var x = r.left + r.width / 2, y = r.top + Math.min(r.height / 2, 40);
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var n = still ? (o.say ? 0 : 1) : Math.max(1, Math.min(o.n || 10, 18));
  var box = document.createElement('div'); box.className = 'sp-box'; box.setAttribute('aria-hidden', 'true');
  for(var i = 0; i < n; i++){
    var c = document.createElement('i'), a = -Math.PI / 2 + (Math.random() - .5) * 2.6, d = 55 + Math.random() * (o.big ? 140 : 75), z = 16 + Math.random() * 14;
    c.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + z + 'px;height:' + z + 'px;--dx:' + Math.round(Math.cos(a) * d) + 'px;--dy:' + Math.round(Math.sin(a) * d) +
      'px;--r:' + Math.round((Math.random() - .5) * 150) + 'deg;animation-delay:' + (i * 16) + 'ms';
    box.appendChild(c);
  }
  var t = null;
  if(o.say){ t = document.createElement('b'); t.textContent = o.say; t.style.cssText = 'left:' + x + 'px;top:' + Math.max(70, y) + 'px'; box.appendChild(t); }
  document.body.appendChild(box);
  if(t){ var half = t.offsetWidth / 2 + 12; t.style.left = Math.max(half, Math.min(innerWidth - half, x)) + 'px'; }   // keep the words on screen
  setTimeout(function(){ if(box.parentNode) box.parentNode.removeChild(box); }, o.say ? 1900 : 1300);
};
// Teen or adult (assets/who.js): a small switch at the bottom of every page with a footer. Changing it reloads the page.
ready(function(){
  var foot = document.querySelector('.site-foot .wrap'); if(!foot || !window.SharpWho) return;
  var cur = window.SharpWho.get() || 'teen', row = document.createElement('div'); row.className = 'who-switch'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Show examples for');
  var lb = document.createElement('span'); lb.textContent = 'Examples for:'; row.appendChild(lb);
  [['teen', 'Teens'], ['adult', 'Adults']].forEach(function(o){
    var b = document.createElement('button'); b.type = 'button'; b.textContent = o[1]; b.setAttribute('aria-pressed', cur === o[0] ? 'true' : 'false');
    b.addEventListener('click', function(){ if(window.SharpWho.get() === o[0]) return; window.SharpWho.set(o[0]); location.reload(); });
    addEventListener('sharp-who', function(){ b.setAttribute('aria-pressed', window.SharpWho.get() === o[0] ? 'true' : 'false'); });
    row.appendChild(b);
  });
  foot.appendChild(row);
  // Halal mode (assets/who.js): money tips without interest (riba) and halal investing. This device only. Reloads the page.
  if(window.SharpHalal){
    var hon = window.SharpHalal.on(), r3 = document.createElement('div'); r3.className = 'who-switch'; r3.setAttribute('role', 'group'); r3.setAttribute('aria-label', 'Halal mode');
    var l3 = document.createElement('span'); l3.textContent = 'Halal mode:'; r3.appendChild(l3);
    [[false, 'Off'], [true, 'On']].forEach(function(o){
      var b = document.createElement('button'); b.type = 'button'; b.textContent = o[1]; b.setAttribute('aria-pressed', hon === o[0] ? 'true' : 'false');
      b.addEventListener('click', function(){ if(window.SharpHalal.on() === o[0]) return; window.SharpHalal.set(o[0]); location.reload(); });
      r3.appendChild(b);
    });
    var a3 = document.createElement('a'); a3.href = (document.querySelector('link[rel="manifest"]') ? new URL('about/index.html#halal', document.querySelector('link[rel="manifest"]').href).href : '/about/#halal'); a3.textContent = 'What it changes'; r3.appendChild(a3);
    foot.appendChild(r3);
    // Telling Rome's AI is a separate choice, and starts at No: it can hint at someone's religion.
    if(hon){
      var r5 = document.createElement('div'); r5.className = 'who-switch'; r5.setAttribute('role', 'group'); r5.setAttribute('aria-label', 'Tell Rome\'s AI about Halal mode');
      var l5 = document.createElement('span'); l5.textContent = 'Tell Rome\'s AI too?'; r5.appendChild(l5);
      var ys = [[false, 'No'], [true, 'Yes']].map(function(o){
        var b = document.createElement('button'); b.type = 'button'; b.textContent = o[1]; b.setAttribute('aria-pressed', window.SharpHalal.ai() === o[0] ? 'true' : 'false');
        b.addEventListener('click', function(){ window.SharpHalal.setAi(o[0]); ys.forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); });
        r5.appendChild(b); return b;
      });
      var n5 = document.createElement('span'); n5.style.flexBasis = '100%'; n5.textContent = 'Yes sends "Halal mode is on" with your questions to the AI company, so Rome leaves out interest. That can hint at your religion.'; r5.appendChild(n5);
      foot.appendChild(r5);
    }
  }
  // How often the intro tour plays by itself (assets/intro.js): every visit, sometimes (about once a week) or never (the default). This device only.
  var ip = 'never'; try{ ip = localStorage.getItem('sharp-intro-pref') || 'never'; }catch(e){}
  var r2 = document.createElement('div'); r2.className = 'who-switch'; r2.setAttribute('role', 'group'); r2.setAttribute('aria-label', 'How often to show the intro video');
  var l2 = document.createElement('span'); l2.textContent = 'Intro video:'; r2.appendChild(l2);
  var bs = [['always', 'Every visit'], ['sometimes', 'Sometimes'], ['never', 'Never']].map(function(o){
    var b = document.createElement('button'); b.type = 'button'; b.textContent = o[1]; b.setAttribute('aria-pressed', ip === o[0] ? 'true' : 'false');
    b.addEventListener('click', function(){ try{ localStorage.setItem('sharp-intro-pref', o[0]); }catch(e){} bs.forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); });
    r2.appendChild(b); return b;
  });
  foot.appendChild(r2);
});
ready(function(){
  var site = document.querySelector('.site-foot .wrap'), box = site || document.querySelector('.mini-foot') || document.querySelector('main'); if(!box) return;
  // Everything is saved in this browser, so a shared computer needs one button that removes it all.
  var r4 = document.createElement('div'); r4.className = 'who-switch'; r4.setAttribute('role', 'group'); r4.setAttribute('aria-label', 'Saved on this device');
  var l4 = document.createElement('span'); l4.textContent = 'Your work saves on this device only.'; r4.appendChild(l4);
  var b4 = document.createElement('button'); b4.type = 'button'; b4.textContent = 'Clear my data'; r4.appendChild(b4);
  b4.addEventListener('click', function(){
    if(!confirm('Clear everything Sharp saved on this device? Your numbers, goals, check-ins, lesson progress and chats will be gone. This can\'t be undone.')) return;
    window.SharpClearing = true;
    // Kept: the visit count (so the demo doesn't start again) and the random device code (daily AI limits). Neither says anything about you.
    try{ var hold = {}; ['sharp-visits', 'sharp-in-app', 'sharp-device'].forEach(function(k){ hold[k] = localStorage.getItem(k); }); localStorage.clear(); Object.keys(hold).forEach(function(k){ if(hold[k] != null) localStorage.setItem(k, hold[k]); }); sessionStorage.removeItem('sharp-agent-chat'); sessionStorage.removeItem('sharp-agent-level'); }catch(e){}
    location.replace(location.pathname + (/(^|[?&])home\b/.test(location.search) ? '?home' : ''));
  });
  if(!site){   // the Courses and course pages don't use sharp.css's footer
    r4.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;padding:14px 16px 100px;font-size:.9rem;text-align:center';
    b4.style.cssText = 'min-height:44px;padding:8px 16px;border-radius:999px;border:1.5px solid currentColor;background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer';
  }
  box.appendChild(r4);
  window.SharpCopyBox = { row: r4, before: b4, look: b4.style.cssText };   // "Save a copy" and "Load a copy" (copy.js) go here
  var cs = document.createElement('script'); cs.src = base + 'assets/copy.js'; document.body.appendChild(cs);
});
// Home: tap Rome's logo and he hops, pops a few gold coins and opens.
ready(function(){
  var f = document.querySelector('.hc-cherry .ch-face'); if(!f) return;
  f.addEventListener('click', function(){
    f.classList.remove('hop'); void f.offsetWidth; f.classList.add('hop'); window.SharpPop(f, { n: 8 });
    setTimeout(function(){ if(window.SharpCherry && window.SharpCherry.open) window.SharpCherry.open(); }, 380);
  });
});
// Rome remembers you: name, business and goal from Rome's chat ('sharp-cherry-me') and the First $100 Plan ('sharp-first100').
ready(function(){
  var line = document.querySelector('.hc-me'); if(!line) return;
  var m = null, f = null; try{ m = JSON.parse(localStorage.getItem('sharp-cherry-me') || 'null'); f = JSON.parse(localStorage.getItem('sharp-first100') || 'null'); }catch(e){}
  m = m || {}; f = f && typeof f === 'object' ? f : null;
  var name = m.name || (f && f.name ? String(f.name).split(/\s+/)[0].replace(/[^A-Za-z'-]/g, '').slice(0, 20) : '');
  var goal = +m.goal || (f && +f.goal) || 0, got = 0;
  if(f && f.logs) f.logs.forEach(function(l){ got += +l.v || 0; });
  if(!name && !goal) return;
  var usd = function(n){ return '$' + Math.round(n).toLocaleString('en-US'); };
  line.textContent = 'Welcome back' + (name ? ', ' + name : '') + '.' +
    (goal ? (got >= goal ? ' You hit your ' + usd(goal) + ' goal!' : ' ' + usd(got) + ' of your ' + usd(goal) + ' goal.') : '');
  line.hidden = false;
});
})();
