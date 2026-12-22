/* The two chat windows on every page (loaded by voice.js). Both are the owner's own widgets, both have Type | Talk:
   - the Sharp Basics Coach, bottom right (Worker "sharpbasics-coach", config.js COACH.widget, window.SharpBasicsCoach)
   - Rome, bottom left (Worker "sharpbasics-rome-bot", config.js ROME.widget, window.SharpBasicsRome)
   This file sets them up so they follow Sharp's rules:
   - Type: answers come from Sharp's own brain (agent.js: exact maths, private-details check, teen/adult, 8 a day, chat saved on this
     device), or Rome's on-device answers while the AI is off. The widget's own server got sums wrong and said chats "stay in your
     browser", which isn't true (tested 2026-12-22), so nothing typed is sent there.
     The two windows share one chat and one daily allowance.
   - Coach's Talk: 18+ gets ElevenLabs, only after the recording notice and a yes (exact pinned version). Everyone else calls Rome.
   - Rome's Talk: the browser's own speech tools, any age, with a line saying who hears it. Never ElevenLabs, never Vapi.
   - If the widget ever changes so this can't be done safely, it's removed and voice.js uses the built-in panel.
   Everything shown is set with textContent only. */
(function(){
"use strict";
var KEY = 'sharp-agent-chat';
var CSS = '.~root{font-family:"Karla","Helvetica Neue",Arial,system-ui,sans-serif;font-size:16px}.~panel,.~launcher,.~msg,.~chip,.~input,.~send,.~switch,.~switch button,.~iconbtn,.~logo{border-radius:4px!important}.~title{white-space:normal;line-height:1.15;font-size:16px}' +
  '.~input{font-size:16px!important}.~launcher{min-height:52px;font-size:16px;bottom:max(16px,env(safe-area-inset-bottom));transition:opacity .2s,visibility .2s}' +
  ':host(.co-hide) .~launcher{opacity:0;visibility:hidden}.~floating .~panel{bottom:max(16px,env(safe-area-inset-bottom))!important;height:min(640px,calc(100vh - 32px));height:min(640px,calc(100dvh - 32px))}' +
  'button:focus-visible,a:focus-visible{outline:3px solid #fff;outline-offset:2px}.~iconbtn{width:40px;height:40px}.~switch button{min-height:36px;font-size:14px}.~chip{min-height:40px;font-size:14px}.~send{min-height:44px;font-size:16px}' +
  '.~msg p{margin:0}.~msg p+p{margin-top:8px}.co-steps{margin:10px 0 0;padding:0 0 0 20px}.co-steps li{margin:4px 0}.co-links{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}' +
  '.co-links a{display:inline-flex;align-items:center;min-height:40px;padding:0 12px;border:1px solid #22d3ee;border-radius:4px;color:#67e8f9;font-weight:600;text-decoration:none}' +
  '.co-heard{margin:0;font-size:13px;color:#b6c2dc;max-width:340px}.~foot{font-size:12.5px;line-height:1.4}.co-new{background:none;border:0;color:#67e8f9;font:inherit;font-weight:700;text-decoration:underline;cursor:pointer;padding:8px 6px;min-height:36px}' +
  '.co-gate{position:absolute;inset:0;overflow:auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:14px;color:#c9d4ea;font-size:15px;line-height:1.5;text-align:center}.co-gate p{margin:0;max-width:320px}.co-gate b{color:#fff;font-size:17px}' +
  '.co-go{min-height:50px;padding:0 24px;border:0;border-radius:4px;background:#22d3ee;color:#03222b;font-family:inherit;font-weight:800;font-size:17px;cursor:pointer}.co-go:disabled{opacity:.6}.~note{font-size:14px}.~note button{font-size:14px;min-height:36px}' +
  // ElevenLabs' window in Sharp's colours (it reads these).
  'elevenlabs-convai{--el-base:#0d1020;--el-base-hover:#171b30;--el-base-active:#1e2440;--el-base-border:#2a3358;--el-base-subtle:#b6c2dc;--el-base-primary:#f2f6ff;--el-base-error:#ff8d7d;--el-accent:#22d3ee;--el-accent-hover:#5ee9fb;--el-accent-active:#06b6d4;--el-accent-border:#06b6d4;--el-accent-subtle:#0a3a46;--el-accent-primary:#03222b}' +
  '@media (max-width:480px){.~title{font-size:14px;white-space:normal;line-height:1.15}.~head{padding:10px;gap:8px}}';
function el(tag, cls, text, parent){ var e = document.createElement(tag); if(cls) e.className = cls; if(text != null) e.textContent = text; if(parent) parent.appendChild(e); return e; }
var COACH_CSS = '.~launcher{right:max(16px,env(safe-area-inset-right))}.~sub{display:none}@media (max-width:480px){.~launcher .~lt{font-size:0}.~launcher .~lt::after{content:"Coach";font-size:16px}}';   // short on phones, so it never touches Ask Rome
// Rome keeps his own logo (the gold laurel wreath), never a letter.
var ROME_CSS = '.~launcher{left:max(16px,env(safe-area-inset-left))!important}.~sub{font-size:13px}.~logo,.~dot{background:url("BASE_assets/rome.svg") center/cover!important;color:transparent!important;box-shadow:none!important;border-radius:50%!important}.~logo{width:38px;height:38px}.~launcher .~dot{width:30px;height:30px}.~launcher{padding:8px 16px 8px 10px}' +
  '.~talk-sub{font-size:14px;max-width:340px}.~status,.~note{font-size:14px}.~btn{min-height:40px;font-size:14px;border-radius:4px}.~talk>*{flex:none!important}.~mic{flex:none}.~mic:disabled{cursor:default}';
function saved(){ try{ var v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.filter(function(m){ return m && typeof m.text === 'string'; }) : []; }catch(e){ return []; } }

// Two windows, one chat: opening one closes the other, so they never cover each other on a phone.
var open = {}, realFetch = window.fetch, answers = {};
// Each widget posts to an address that doesn't exist (its data-api setting): the message is answered right here instead.
window.fetch = function(u, opt){
  var f = typeof u === 'string' && answers[u]; if(!f) return realFetch.apply(window, arguments);
  var q = ''; try{ var m = JSON.parse(opt.body).messages; q = String(m[m.length - 1].content || '').slice(0, 500); }catch(e){}
  return f(q).then(function(d){ return new Response(JSON.stringify(d), { status: 200, headers: { 'content-type': 'application/json' } }); });
};

function chatWindow(o){
  var root = null, last = null, P = o.prefix, API = location.origin + '/' + o.name + '-window';
  function $(c){ return root.querySelector('.' + P + c); }

  /* ---------- Type: answer here instead of the widget's own server ---------- */
  function brain(){   // the AI chat code, or null when the AI is off
    var n = 0; return new Promise(function(ok){ (function look(){
      var off = null; try{ off = sessionStorage.getItem('sharp-ai'); }catch(e){}
      if(window.SharpAgent && window.SharpAgent.turn) ok(window.SharpAgent); else if(off === '0' || !navigator.onLine || n++ > 60) ok(null); else setTimeout(look, 100);
    })(); });
  }
  function offline(q){
    return new Promise(function(ok, bad){
      if(window.SharpCherryOffline) return ok();
      var s = document.createElement('script'); s.src = o.base + 'assets/cherry-offline.js'; s.onload = ok; s.onerror = function(){ bad({ say: 'Couldn\'t load the answers. Check your connection and try again.' }); }; document.head.appendChild(s);
    }).then(function(){ return window.SharpCherryOffline.quick(q); });
  }
  function answer(q){
    return brain().then(function(a){ return a ? a.turn(q) : offline(q); })
      .then(function(m){ last = m; setTimeout(dress, 0, 0); return { reply: m.text }; }, function(e){ return { reply: (e && e.say) || 'Something went wrong. Please try again.' }; });
  }
  answers[API + o.path] = answer;
  // Adds the next steps and the buttons to Sharp's own pages under a reply.
  function extras(b, m){
    if(m.steps && m.steps.length){ var ol = el('ol', 'co-steps', null, b); m.steps.forEach(function(s){ el('li', null, s, ol); }); }
    var ok = (m.links || []).filter(function(l){ return l && typeof l.url === 'string' && /^\/[a-z0-9\-\/#]*$/.test(l.url); });
    if(ok.length){ var row = el('div', 'co-links', null, b); ok.forEach(function(l){ var a = el('a', null, l.label + ' →', row); a.href = o.base.replace(/\/$/, '') + l.url; }); }
  }
  function dress(n){
    if($('typing')){ if(n < 100) setTimeout(dress, 20, n + 1); return; }   // the widget hasn't put the reply up yet
    var all = $('msgs').querySelectorAll('.bot:not(.' + P + 'typing)'), b = all[all.length - 1], log = $('msgs'); if(!last || !b) return;
    extras(b, last); last = null; log.scrollTop = Math.max(0, b.offsetTop - log.offsetTop - 10);   // start of the answer, not its end
  }

  /* ---------- Talk: 18+ with a notice, everyone else calls Rome ---------- */
  // The coach widget would load ElevenLabs by itself, any version, with no question asked. It waits for a script tag that's already on the
  // page, so this inert one (never fetched) holds it back; voice.js loads the pinned, checked version after a yes.
  var hold = document.createElement('script'); if(o.voice){ hold.type = 'text/plain'; hold.setAttribute('src', '#convai-widget-embed'); document.head.appendChild(hold); }
  function gate(){
    var box = $('el'), id = o.id(), w = box.querySelector('elevenlabs-convai'), g = box.querySelector('.co-gate');
    var sub = $('talk-sub'), title = $('talk-title'); title.hidden = sub.hidden = true; title.style.display = sub.style.display = 'none';
    if(w && id) return; if(w) w.remove(); if(g) g.remove();
    g = el('div', 'co-gate', null, box);
    el('b', null, id ? 'Talk to your coach' : 'Call Rome, your coach', g);
    var msg = el('p', null, id ? 'This voice runs on ElevenLabs. It records and stores what you say and may share it with its service providers. Don\'t share private details. AI can be wrong.' :
      'Talking uses Vapi: your voice goes to Rome only during the call. Don\'t share private details. AI can be wrong.', g); msg.setAttribute('aria-live', 'polite');
    var go = el('button', 'co-go', id ? 'I\'m 18+: talk now' : 'Call Rome', g); go.type = 'button';
    go.addEventListener('click', function(){
      if(!id){ window.SharpBasicsCoach.close(); o.call(); return; }
      go.disabled = true;
      o.voice(id, function(t){ msg.textContent = t; }, box).then(function(){ if(!o.id()){ gate(); return; } g.remove(); hold.dispatchEvent(new Event('load')); },
        function(){ go.disabled = false; msg.textContent = navigator.onLine ? 'Couldn\'t load the coach. Try again, or type instead.' : 'You\'re offline. Connect to the internet, then try again.'; });
    });
  }

  function guard(){
    gate(); addEventListener('sharp-who', gate);
    // Only the voice widget that voice.js made after a yes may be in there. Anything else goes, and the question comes back.
    var box = $('el');
    new MutationObserver(function(){ [].forEach.call(box.querySelectorAll('elevenlabs-convai'), function(e){ if(!e.sharpOk || !o.id()) e.remove(); }); if(!box.querySelector('elevenlabs-convai,.co-gate')) gate(); }).observe(box, { childList: true });
  }

  /* ---------- The chat from last time ---------- */
  function fill(){
    var log = $('msgs'), chat = saved(), chips = $('chips'); if($('typing')) return;
    [].slice.call(log.children, 1).forEach(function(b){ b.remove(); }); chips.hidden = !!chat.length;
    chat.forEach(function(m){ var b = el('div', P + 'msg ' + (m.role === 'user' ? 'user' : 'bot'), m.text, log); if(m.role !== 'user') extras(b, m); });
    log.scrollTop = log.scrollHeight;
  }
  function fresh(){
    if($('typing')) return;
    if(window.SharpAgent && window.SharpAgent.forget) window.SharpAgent.forget(); try{ localStorage.removeItem(KEY); }catch(e){}
    fill(); $('input').focus();
  }

  function setUp(){
    var host = document.getElementById(o.host); root = host && host.shadowRoot;
    var need = ['launcher', 'panel', 'msgs', 'chips', 'input', 'foot', 'talk', 'talk-sub', 'talk-title'].concat(o.voice ? ['el'] : ['mic']);
    if(!root || !window[o.api] || !need.every($)){ if(host) host.remove(); return null; }
    el('style', null, (CSS + (o.voice ? COACH_CSS : ROME_CSS)).replace(/~/g, P).replace('BASE_', o.base), root);
    var foot = $('foot'); foot.textContent = 'AI can be wrong. What you type is sent to an AI to answer. Don\'t type private details. ';
    var nb = el('button', 'co-new', 'New chat', foot); nb.type = 'button'; nb.addEventListener('click', fresh);
    $('input').maxLength = 500;
    fill();
    if(o.voice) guard(); else el('p', 'co-heard', 'Your browser turns your speech into text, and may use its maker\'s servers to do it (like Google or Apple). The words then go to an AI to answer. Don\'t share private details.', $('talk')).parentNode.insertBefore($('talk').lastChild, $('talk-sub').nextSibling);   // above the microphone, so it's read first
    // Opening this window closes the other one, and shows the chat so far.
    var panel = $('panel'), other = function(){ return open[o.name === 'coach' ? 'rome' : 'coach']; };
    new MutationObserver(function(){ host.classList.toggle('co-open', !panel.hidden); document.documentElement.classList.toggle('co-' + o.name + '-open', !panel.hidden); if(!panel.hidden){ if(other()) other().close(); fill(); } }).observe(panel, { attributes: true, attributeFilter: ['hidden'] });
    // These buttons hide while a window is open, and while the home page's big button is on screen.
    var html = document.documentElement, hide = function(){ host.classList.toggle('co-hide', html.classList.contains('co-hide') || html.classList.contains('co-coach-open') || html.classList.contains('co-rome-open')); };
    new MutationObserver(hide).observe(html, { attributes: true, attributeFilter: ['class'] }); hide();
    var w = window[o.api]; return open[o.name] = { open: function(m, q){ w.open(m, q); }, close: function(){ if(!panel.hidden) w.close(); }, shown: function(){ return !panel.hidden; } };
  }
  return new Promise(function(ok){
    var s = document.createElement('script'); s.src = o.url; s.setAttribute('data-api', API); s.setAttribute('data-sb-' + o.name, '');
    s.onload = function(){ var w = null; try{ w = setUp(); }catch(e){ console.warn('coach', e); var h = document.getElementById(o.host); if(h) h.remove(); } ok(w); };
    s.onerror = function(){ ok(null); };
    document.body.appendChild(s);
  });
}
window.SharpCoachWindow = function(o){ return chatWindow(Object.assign({ name: 'coach', prefix: 'sbc-', path: '/api/chat', host: 'sb-money-coach', api: 'SharpBasicsCoach' }, o)); };
window.SharpRomeWindow = function(o){ return chatWindow(Object.assign({ name: 'rome', prefix: 'sb-rome-', path: '/chat', host: 'sb-rome-host', api: 'SharpBasicsRome' }, o)); };
})();
