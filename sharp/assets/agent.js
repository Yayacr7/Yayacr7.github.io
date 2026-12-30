/* Rome chat (the Ask Rome agent): a chat button on every page (loaded by shell.js only when the AI is switched on).
   It sends the chat to /api/agent, which searches Sharp's lessons and replies with an answer,
   next steps and buttons to the right pages. Everything shown is set with textContent only. */
(function(){
"use strict";
if(window.__sharpAgent) return; window.__sharpAgent = true;
var me = document.currentScript && document.currentScript.src;
var base = me ? me.replace(/assets\/agent\.js(\?.*)?$/, '') : '/';
var KEY = 'sharp-agent-chat', MAX = 8, busy = false;
var chat = load();

function load(){ try{ var v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.slice(-MAX) : []; }catch(e){ return []; } }
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(chat.slice(-MAX))); }catch(e){} }

/* Same privacy checks as the server (functions/_lib/guard.js), so private details never leave the device. */
function luhn(d){ var s = 0, alt = false; for(var i = d.length - 1; i >= 0; i--){ var n = +d[i]; if(alt){ n *= 2; if(n > 9) n -= 9; } s += n; alt = !alt; } return s % 10 === 0; }
function privateDetail(t){
  var cards = t.match(/(?:\d[ -]?){13,19}/g) || [];
  for(var i = 0; i < cards.length; i++) if(luhn(cards[i].replace(/\D/g, ''))) return 'a card number';
  if(/\b\d{3}-\d{2}-\d{4}\b/.test(t)) return 'an ID number';
  if(/[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(t)) return 'an email address';
  if(/(?:^|[^\d$])\(?\d{3}\)?[\s.-]?\d{3}[\s.-]\d{4}\b|\b\d{10,12}\b|\+\d[\d\s-]{7,}\d/.test(t)) return 'a phone or account number';
  if(/\b[A-Z]{2}\d{2}[A-Z0-9]{11,30}\b/.test(t)) return 'a bank account number';
  if(/\b(password|passcode|pin code|login)\s*[:=]/i.test(t)) return 'a password';
  return null;
}

// The signed-in visitor's Supabase token (if any), so the server can tell which Rome their plan gets.
function token(){ try{ for(var i = 0; i < localStorage.length; i++){ var k = localStorage.key(i); if(/^sb-.+-auth-token$/.test(k)){ var v = JSON.parse(localStorage.getItem(k)); if(v && typeof v.access_token === 'string') return v.access_token; } } }catch(e){} return ''; }
function el(tag, cls, text, parent){ var e = document.createElement(tag); if(cls) e.className = cls; if(text != null) e.textContent = text; if(parent) parent.appendChild(e); return e; }

// The page path the server knows ("/tools/budget/"), so the agent knows where the visitor is.
// In Courses it also sends which lesson is open ("/learn/#money"), so "explain this" means that lesson.
function page(){ var p = location.pathname.replace(/index\.html$/, ''), l = /\/learn\/$/.test(p) && document.querySelector('section.page.show .lesson-head'); return l ? p + '#' + l.parentNode.id : p; }

var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = base + 'assets/agent.css'; document.head.appendChild(css);

var launch = el('button', 'ag-launch', null, document.body);
launch.type = 'button'; launch.setAttribute('aria-haspopup', 'dialog'); launch.setAttribute('aria-controls', 'ag-panel');
el('span', 'ag-face', 'R', launch).setAttribute('aria-hidden', 'true');
el('span', 'ag-launch-t', 'Rome', launch);

var panel = el('section', 'ag-panel', null, document.body);
panel.id = 'ag-panel'; panel.hidden = true;
panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'false'); panel.setAttribute('aria-labelledby', 'ag-title');
var head = el('div', 'ag-head', null, panel);
var ht = el('div', null, null, head);
var titleEl = el('p', 'ag-title', 'Rome', ht); titleEl.id = 'ag-title';
var lvlEl = el('span', 'ag-lvl', null, titleEl);
function showLevel(n){ if(typeof n !== 'string' || !/^Rome (Dan|Tutor|Coach|Pro)$/.test(n)) return; lvlEl.textContent = n === 'Rome' ? '' : n.split(' ')[1]; try{ sessionStorage.setItem('sharp-agent-level', n); }catch(e){} }
try{ showLevel(sessionStorage.getItem('sharp-agent-level')); }catch(e){}
el('p', 'ag-sub', 'Sharp\'s helper. Rome reads the lessons and takes you to the right tool.', ht);
var newBtn = el('button', 'ag-icon', 'New', head); newBtn.type = 'button'; newBtn.setAttribute('aria-label', 'Start a new chat');
var closeBtn = el('button', 'ag-icon', '✕', head); closeBtn.type = 'button'; closeBtn.setAttribute('aria-label', 'Close Rome');

var log = el('div', 'ag-log', null, panel);
log.setAttribute('role', 'log'); log.setAttribute('aria-live', 'polite'); log.tabIndex = 0;

var form = el('form', 'ag-form', null, panel);
var label = el('label', 'ag-sr', 'Message Rome', form); label.htmlFor = 'ag-q';
var q = el('textarea', 'ag-q', null, form); q.id = 'ag-q'; q.rows = 1; q.maxLength = 500;
q.placeholder = 'Ask anything…'; q.setAttribute('enterkeyhint', 'send');
var send = el('button', 'ag-send', 'Send', form); send.type = 'submit';
var status = el('p', 'ag-status', '', panel); status.setAttribute('role', 'status');
el('p', 'ag-note', 'AI can be wrong. Don\'t type private details. Numbers in the tools stay on your device.', panel);

var IDEAS = ['Help me save $500', 'I want to start a small business. Where do I start?', 'How do I plan my week?', 'How do I price what I sell?'];

function say(t, kind){ status.textContent = t; status.className = 'ag-status' + (kind ? ' ' + kind : ''); }

function paragraphs(text, parent){
  text.split(/\n+/).forEach(function(line){ line = line.trim(); if(line) el('p', null, line, parent); });
}

// The newest reply types itself out quickly, word by word, like a live AI (skipped for reduced motion).
var animate = -1, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
function typeOut(b){
  var ps = [].slice.call(b.querySelectorAll('p, li')), extra = [].slice.call(b.querySelectorAll('.ag-steps-t, .ag-steps, .ag-links'));
  var parts = ps.map(function(p){ var w = p.textContent.split(/(\s+)/); p.textContent = ''; return { p: p, w: w }; });
  extra.forEach(function(x){ x.style.visibility = 'hidden'; });
  var i = 0, k = 0;
  (function tick(){
    for(var n = 0; n < 3 && i < parts.length; n++){
      var part = parts[i]; part.p.textContent += part.w[k++] || '';
      if(k >= part.w.length){ i++; k = 0; }
    }
    if(i < parts.length) setTimeout(tick, 16);
    else extra.forEach(function(x){ x.style.visibility = ''; });
  })();
}
function drawBot(m, parent, typing){
  var b = el('div', 'ag-msg bot', null, parent);
  paragraphs(m.text, b);
  if(m.steps && m.steps.length){
    el('p', 'ag-steps-t', 'Your next steps', b);
    var ol = el('ol', 'ag-steps', null, b);
    m.steps.forEach(function(s){ el('li', null, s, ol); });
  }
  if(m.links && m.links.length){
    var row = el('div', 'ag-links', null, b);
    m.links.forEach(function(l){
      if(typeof l.url !== 'string' || !/^\/[a-z0-9\-\/#]*$/.test(l.url)) return;   // only Sharp's own pages
      var a = el('a', 'ag-link', l.label + ' →', row);
      a.href = base.replace(/\/$/, '') + l.url;
    });
  }
  if(typing && !still) typeOut(b);
}

function draw(){
  log.textContent = '';
  if(!chat.length){
    var w = el('div', 'ag-msg bot', null, log);
    el('p', null, 'Hi, I\'m Rome! Ask me anything, from saving money and starting a business to planning your week. I\'ll give you a plan and take you to the right tool.', w);
    var row = el('div', 'ag-ideas', null, log);
    IDEAS.forEach(function(t){
      var b = el('button', 'ag-idea', t, row); b.type = 'button';
      b.addEventListener('click', function(){ q.value = t; submit(); });
    });
  }
  chat.forEach(function(m, i){
    if(m.role === 'user') el('div', 'ag-msg me', m.text, log);
    else drawBot(m, log, i === animate);
  });
  animate = -1;
  if(busy){ var t = el('div', 'ag-msg bot ag-typing', null, log); t.setAttribute('aria-label', 'Rome is working'); el('span', null, null, t); el('span', null, null, t); el('span', null, null, t); }
  // Show the start of the newest reply, not its end.
  var last = log.lastElementChild;
  log.scrollTop = last && last.classList.contains('bot') && chat.length ? Math.max(0, last.offsetTop - log.offsetTop - 8) : log.scrollHeight;
}

function open(){
  panel.hidden = false; launch.setAttribute('aria-expanded', 'true'); document.documentElement.classList.add('ag-open');
  draw(); setTimeout(function(){ q.focus(); }, 30);
}
function close(){
  panel.hidden = true; launch.setAttribute('aria-expanded', 'false'); document.documentElement.classList.remove('ag-open'); launch.focus();
}
/* Keep the button clear of bars stuck to the bottom of the page (like the budget summary bar). */
var lift = 0, raf = 0;
function place(){
  raf = 0;
  var r = launch.getBoundingClientRect(), x = r.left + r.width / 2, need = 0;
  launch.style.visibility = 'hidden';
  [r.bottom - 4 + lift, r.top + 4 + lift].forEach(function(y){
    var hit = document.elementFromPoint(x, Math.min(y, innerHeight - 2));
    for(var n = hit; n && n !== document.body; n = n.parentElement){
      var pos = getComputedStyle(n).position;
      if(pos === 'fixed' || pos === 'sticky'){ var b = n.getBoundingClientRect(); if(b.bottom >= innerHeight - 40) need = Math.max(need, innerHeight - b.top + 10 - 16); break; }
    }
  });
  launch.style.visibility = '';
  if(need !== lift){ lift = need; launch.style.transform = lift ? 'translateY(' + (-lift) + 'px)' : ''; }
}
function later(){ if(!raf) raf = requestAnimationFrame(place); }
addEventListener('scroll', later, { passive: true }); addEventListener('resize', later); setTimeout(place, 300);

launch.addEventListener('click', function(){ panel.hidden ? open() : close(); });
closeBtn.addEventListener('click', close);
window.SharpAgent = { open: open, ask: function(t){ open(); if(busy) return; q.value = String(t || '').slice(0, 500); submit(); } };
newBtn.addEventListener('click', function(){ if(busy) return; chat = []; save(); say(''); draw(); q.focus(); });
document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && !panel.hidden) close(); });

function grow(){ q.style.height = 'auto'; q.style.height = Math.min(q.scrollHeight, 120) + 'px'; }
q.addEventListener('input', grow);
q.addEventListener('keydown', function(e){ if(e.key === 'Enter' && !e.shiftKey && !e.isComposing){ e.preventDefault(); submit(); } });
form.addEventListener('submit', function(e){ e.preventDefault(); submit(); });

// One message: checks it, sends the chat, saves both sides. Gives back the reply, or throws { say } (nothing is saved then).
// Used by this window and by the Sharp Basics Coach window (coach.js), so both follow the same rules.
function turn(raw){
  var text = String(raw || '').replace(/\s+/g, ' ').trim(), no = function(t){ return Promise.reject({ say: t }); };
  if(busy) return no('Still answering your last message. Give it a few seconds.');
  if(text.length < 2) return no('Type a message first.');
  var pd = privateDetail(text);
  if(pd) return no('Your message looks like it has ' + pd + ' in it, so it wasn\'t sent. Please take it out. Sharp never needs private details.');
  if(!navigator.onLine) return no("You're offline. Connect to the internet, then try again.");
  chat = load();   // another tab may have added to it
  if(chat.length && chat[chat.length - 1].role === 'user') chat.pop();   // a question that never got its answer
  chat.push({ role: 'user', text: text }); chat = chat.slice(-MAX); save();
  busy = true;
  var ctrl = 'AbortController' in window ? new AbortController() : null;
  var timer = setTimeout(function(){ if(ctrl) ctrl.abort(); }, 70000);
  var body = { page: page(), messages: chat.map(function(m){ return { role: m.role, text: m.text }; }) };
  var hd = { 'content-type': 'application/json' }, tk = token(); if(tk) hd.authorization = 'Bearer ' + tk; if(window.SharpDevice) hd['x-sharp-device'] = window.SharpDevice; var wh = ''; try{ wh = localStorage.getItem('sharp-who') || ''; }catch(e){} if(wh === 'teen' || wh === 'adult') hd['x-sharp-who'] = wh;
  if(window.SharpHalal && window.SharpHalal.ai()) hd['x-sharp-halal'] = 'on';   // only after the visitor's own yes (footer)
  // 409 = someone else just asked the very same question (a whole class can tap one starter question together): wait, then get that
  // answer from the cache instead of showing an error. Stops with the 70-second timer above.
  function ask(){
    return fetch((window.SharpAPI || base) + 'api/agent', { method: 'POST', headers: hd, body: JSON.stringify(body), signal: ctrl ? ctrl.signal : undefined, credentials: 'same-origin' })
      .then(function(r){ return r.status === 409 && ++tries < 15 ? new Promise(function(ok){ setTimeout(ok, 3500 + Math.random() * 1500); }).then(ask) : r; });
  }
  var tries = 0, done = function(){ clearTimeout(timer); busy = false; };
  return ask()
    .then(function(r){ return r.json().catch(function(){ return null; }); })
    .then(function(d){
      if(!d || !d.ok || typeof d.reply !== 'string') throw { say: (d && d.message) || 'Something went wrong. Please try again.' };
      showLevel(d.level);
      var m = { role: 'assistant', text: d.reply, covered: !!d.covered, steps: Array.isArray(d.steps) ? d.steps.slice(0, 7) : [], links: Array.isArray(d.links) ? d.links.slice(0, 3) : [] };
      chat.push(m); chat = chat.slice(-MAX); done(); save(); return m;
    })
    .catch(function(e){
      if(busy){ chat.pop(); save(); } done();
      throw e && e.say ? e : { say: e && e.name === 'AbortError' ? 'That took too long. Please try again.' : "Couldn't reach Sharp. Check your connection and try again." };
    });
}
window.SharpAgent.turn = turn;
window.SharpAgent.forget = function(){ if(busy) return false; chat = []; save(); return true; };

function submit(){
  if(busy) return;
  var text = q.value, p = turn(text);
  if(busy){ q.value = ''; grow(); send.disabled = true; say('Rome is thinking…'); draw(); }
  p.then(function(){ animate = chat.length - 1; say(''); }, function(e){ q.value = text; grow(); say(e.say, 'err'); q.focus(); })
    .then(function(){ send.disabled = false; draw(); });
}
})();
