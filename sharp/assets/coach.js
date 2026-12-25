/* The one chat window on every page (loaded by voice.js): the owner's "sharpbasics-coach" widget, with Type | Talk.
   (Owner, 2026-12-22: "you can use just one chat button" and "the new Rome should replace the old Vapi calls".)
   This file sets it up so it follows Sharp's rules:
   - Type: answers come from Sharp's own brain (agent.js: exact maths, private-details check, teen/adult, 8 a day, chat saved on this
     device), or Rome's on-device answers while the AI is off. The widget's own server got sums wrong and said chats "stay in your
     browser", which isn't true (tested 2026-12-22), so nothing typed is sent there.
   - Talk, 18+: ElevenLabs, only after the recording notice and a yes (exact pinned version).
   - Talk, everyone else: Rome. The owner's "sharpbasics-rome-bot" widget is placed inside this window, showing only its Talk screen: the
     browser's own speech tools, with a line saying who hears it. Same brain, same chat, same daily allowance as Type.
   - If the coach widget ever changes so this can't be done safely, it's removed and voice.js uses the plain typed chat.
   Everything shown is set with textContent only. */
(function(){
"use strict";
var KEY = 'sharp-agent-chat';
var CSS = '.~root{font-family:"Karla","Helvetica Neue",Arial,system-ui,sans-serif;font-size:16px}.~panel,.~launcher,.~msg,.~chip,.~input,.~send,.~switch,.~switch button,.~iconbtn,.~logo{border-radius:4px!important}.~title{white-space:normal;line-height:1.15;font-size:16px}' +
  '.~input{font-size:16px!important}.~launcher{min-height:52px;font-size:16px;bottom:calc(max(16px,env(safe-area-inset-bottom)) + var(--co-lift,0px));transition:opacity .2s,visibility .2s}' +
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
var COACH_CSS = '.~launcher{right:max(16px,env(safe-area-inset-right));padding:8px 16px 8px 10px}.~sub{font-size:13px}@media (max-width:480px){.~launcher .~lt{font-size:0}.~launcher .~lt::after{content:"Coach";font-size:16px}}' +   // short on phones, so it covers less
  // Rome's own logo (the gold laurel wreath), never a letter.
  '.~logo,.~dot{background:url("BASE_assets/rome.svg") center/cover!important;color:transparent!important;box-shadow:none!important;border:0!important;border-radius:50%!important;animation:none!important}.~logo{width:38px;height:38px}.~launcher .~dot{width:30px;height:30px}' +
  '#sb-rome-host{position:absolute;inset:0;overflow:auto}#sb-rome-host[hidden]{display:none}';
// Rome's Talk screen inside the coach window: only that part of his widget shows, with just the latest question and answer (the whole
// chat is on Type).
var ROME_CSS = '.~head,.~note,.~view:not(.~talk){display:none!important}.~panel{left:0!important;height:auto!important;min-height:100%;max-width:none!important;border:0!important;box-shadow:none!important;background:none!important}' +
  '.~talk{padding:4px 4px 12px;background:none}.~talk-sub{font-size:14px;max-width:340px}.~status{font-size:14px}.~btn{min-height:40px;font-size:14px;border-radius:4px}.~talk>*{flex:none!important}.~mic{flex:none}.~mic:disabled{cursor:default}' +
  '.~transcript{max-height:none!important;overflow:visible!important}.~transcript>.~msg:nth-last-child(n+3){display:none}.co-said .~talk-title,.co-said .~talk-sub{display:none!important}';
function saved(){ try{ var v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.filter(function(m){ return m && typeof m.text === 'string'; }) : []; }catch(e){ return []; } }

var realFetch = window.fetch, answers = {};
// Each widget posts to an address that doesn't exist (its data-api setting): the message is answered right here instead.
window.fetch = function(u, opt){
  var f = typeof u === 'string' && answers[u]; if(!f) return realFetch.apply(window, arguments);
  var q = ''; try{ var m = JSON.parse(opt.body).messages; q = String(m[m.length - 1].content || '').slice(0, 500); }catch(e){}
  return f(q).then(function(d){ return new Response(JSON.stringify(d), { status: 200, headers: { 'content-type': 'application/json' } }); });
};

window.SharpCoachWindow = function(o){
  var root = null, last = null, rome = null, romeP = null, spoke = false, deaf = function(){}, P = 'sbc-', API = location.origin + '/coach-window', ROME = location.origin + '/rome-window';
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
  answers[API + '/api/chat'] = answer;
  // The same question asked out loud (or typed) on Rome's Talk screen. If the window was closed while he was thinking, he stays quiet.
  answers[ROME + '/chat'] = function(q){
    if(!spoke){ spoke = true; if(o.talked) o.talked(); }
    return answer(q).then(function(d){ last = null; setTimeout(function(){ if(!talking()) quiet(); }, 80); return d; });
  };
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

  /* ---------- Talk: 18+ with a notice, everyone else gets Rome ---------- */
  // The coach widget would load ElevenLabs by itself, any version, with no question asked. It waits for a script tag that's already on the
  // page, so this inert one (never fetched) holds it back; voice.js loads the pinned, checked version after a yes.
  var hold = document.createElement('script'); hold.type = 'text/plain'; hold.setAttribute('src', '#convai-widget-embed'); document.head.appendChild(hold);
  function talking(){ return !$('panel').hidden && !$('talk').hidden && !o.id(); }
  function quiet(){ try{ speechSynthesis.cancel(); }catch(e){} }
  function script(url, api, tag, set){
    var s = document.createElement('script'); s.src = url; s.setAttribute('data-api', api); s.setAttribute(tag, ''); Object.keys(set || {}).forEach(function(k){ s.setAttribute(k, set[k]); });
    return new Promise(function(ok, bad){ s.onload = ok; s.onerror = bad; document.body.appendChild(s); });
  }
  // Rome's Talk screen, loaded the first time someone who isn't 18+ opens Talk.
  function loadRome(){
    if(!romeP) romeP = script(o.rome, ROME, 'data-sb-rome', { 'data-mode': 'inline' }).then(function(){
      var h = document.getElementById('sb-rome-host'), r = h && h.shadowRoot, q = function(k){ return r.querySelector('.sb-rome-' + k); };
      if(!r || !window.SharpBasicsRome || !['panel', 'talk', 'talk-sub', 'talk-title', 'mic', 'status'].every(q)){ if(h) h.remove(); throw new Error('changed'); }
      el('style', null, (CSS + ROME_CSS).replace(/~/g, 'sb-rome-'), r);
      if(/^Tap the mic/.test(q('talk-sub').textContent)) q('talk-sub').textContent = 'Tap the mic and ask out loud.';   // shorter, so the mic shows on small phones
      // Above the microphone, so it's read first.
      q('talk').insertBefore(el('p', 'co-heard', 'Your browser turns speech into text, and may send the sound to its maker (like Google or Apple). An AI answers and can be wrong. Don\'t share private details.'), q('talk-sub').nextSibling);
      [].forEach.call(r.querySelectorAll('input'), function(i){ i.maxLength = 500; });
      ears(r, q); h.hidden = true; $('el').appendChild(h); rome = h; sync();
    }).catch(function(e){ romeP = null; throw e; });
    return romeP;
  }
  // Rome's ears. The widget's own listening waits for the browser to say "final" and "finished", and iPad/iPhone Safari often never does, so
  // questions were heard but never sent (owner, 2026-12-23: "it doesn't respond"). Safari can also go deaf if the page makes any speech
  // sound as the mic starts. So: this code listens instead, nothing is spoken while the mic is on, and 1.5 quiet seconds after the last
  // word the question is sent. A second tap sends it straight away.
  function ears(r, q){
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition, mic = q('mic'), st = q('status'), form = r.querySelector('.sb-rome-talk form'), box = form && form.querySelector('input');
    var rec = null, words = '', timers = [];
    if(!SR || !st || !form || !box) return;
    function say(t){ st.textContent = t; }
    function later(f, ms){ timers.push(setTimeout(f, ms)); }
    function calm(){ timers.forEach(clearTimeout); timers = []; }
    function stop(){   // let go of the microphone; anything this one still reports is ignored
      calm(); var x = rec; rec = null; mic.classList.remove('listening'); mic.setAttribute('aria-label', 'Tap to talk to Rome');
      if(x){ x.onstart = x.onresult = x.onerror = x.onend = null; try{ x.abort(); }catch(e){} }
    }
    function done(why){
      if(!rec) return; var t = words.trim(); stop();
      if(!t){ say(why || 'I didn\'t catch that. Tap the mic and try again, or type below.'); return; }
      box.value = t.slice(0, 500); form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    }
    var WHY = {
      'not-allowed': 'The microphone is blocked. Allow it for sharpbasics.com in your browser\'s settings, then tap again. Or type below.',
      'service-not-allowed': 'This browser won\'t turn speech into text. Open sharpbasics.com in Safari, and on iPad or iPhone turn on Siri or Dictation in Settings. Or type below.',
      'audio-capture': 'I can\'t reach your microphone. Close other apps that use it, then tap again. Or type below.',
      'network': 'Your browser couldn\'t reach its speech service. Check your internet and tap again, or type below.',
      'no-speech': 'I didn\'t hear anything. Tap the mic and try again, or type below.'
    };
    function listen(){
      var x, wait = 0; words = ''; calm();
      // Tapped while he was still talking: he stops, and the mic opens a moment later (Safari goes deaf if the two overlap).
      try{ if(speechSynthesis.speaking || speechSynthesis.pending){ speechSynthesis.cancel(); wait = 400; } }catch(e){}
      try{ x = new SR(); }catch(e){ say(WHY['service-not-allowed']); return; }
      rec = x; x.lang = 'en-US'; x.interimResults = true; x.continuous = false; x.maxAlternatives = 1;
      x.onstart = function(){
        calm(); mic.classList.add('listening'); mic.setAttribute('aria-label', 'Listening. Tap to send'); say('Listening… ask your question.');
        later(function(){ done('I can\'t hear you. Check your microphone isn\'t muted, then tap again. Or type below.'); }, 9000);
      };
      x.onresult = function(ev){
        var t = ''; for(var i = 0; i < ev.results.length; i++) t += ev.results[i][0].transcript + ' ';
        t = t.replace(/\s+/g, ' ').trim(); if(!t || t === words) return;
        words = t; say(t); calm(); later(done, 1500);
      };
      x.onerror = function(ev){ var e = ev && ev.error; if(words) done(); else done(WHY[e]); };
      x.onend = function(){ done(); };
      say('Starting… tap Allow if it asks for the microphone.');
      later(function(){ say('Still waiting for the microphone. If nothing asked you to allow it, open sharpbasics.com in Safari or Chrome, or type below.'); }, 7000);
      function go(){ if(rec === x) try{ x.start(); }catch(e){ done(WHY['audio-capture']); } }
      if(wait) later(go, wait); else go();
    }
    // Taps are caught before the widget's own click code sees them.
    mic.parentNode.addEventListener('click', function(e){
      if(!mic.contains(e.target) || mic.disabled) return; e.stopImmediatePropagation(); e.preventDefault();
      if(rec) done(); else listen();
    }, true);
    form.addEventListener('submit', stop, true);
    // Some browsers only speak straight after a tap, and the answer comes later. This button always works.
    var play = el('button', 'sb-rome-btn', '▶ Play answer'); play.type = 'button'; play.hidden = true; st.parentNode.insertBefore(play, st.nextSibling);
    play.addEventListener('click', function(){
      var b = r.querySelectorAll('.sb-rome-transcript .bot:not(.err)'), last = b[b.length - 1]; if(!last) return; stop();
      try{ speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(last.textContent); u.lang = 'en-US'; speechSynthesis.speak(u); }catch(e){}
    });
    new MutationObserver(function(){ var a = r.querySelector('.sb-rome-transcript .bot:not(.err)'); play.hidden = !a || !('speechSynthesis' in window); if(a) q('talk').classList.add('co-said'); }).observe(r.querySelector('.sb-rome-transcript'), { childList: true });
    deaf = function(){ if(rec){ stop(); say('Tap to talk'); } };
  }
  function gate(){
    var box = $('el'), id = o.id(), w = box.querySelector('elevenlabs-convai'), g = box.querySelector('.co-gate');
    var sub = $('talk-sub'), title = $('talk-title'); title.hidden = sub.hidden = true; title.style.display = sub.style.display = 'none';
    if(rome) rome.hidden = !!id;
    if(w && id) return; if(w) w.remove(); if(g) g.remove();
    if(rome && !id) return;
    g = el('div', 'co-gate', null, box);
    el('b', null, id ? 'Talk to your coach' : 'Talk to Rome', g);
    var msg = el('p', null, id ? 'This voice runs on ElevenLabs. It records and stores what you say and may share it with its service providers. Don\'t share private details. AI can be wrong.' : 'Getting Rome ready…', g); msg.setAttribute('aria-live', 'polite');
    if(!id){   // sync() loads Rome when Talk is on screen
      g.sharpFail = function(){ msg.textContent = navigator.onLine ? 'Talking couldn\'t load just now. Tap Type and ask your question there instead.' : 'You\'re offline. Connect to the internet to talk, or tap Type.'; };
      return;
    }
    var go = el('button', 'co-go', 'I\'m 18+: talk now', g); go.type = 'button';
    go.addEventListener('click', function(){
      go.disabled = true;
      o.voice(id, function(t){ msg.textContent = t; }, box).then(function(){ if(!o.id()){ gate(); return; } g.remove(); hold.dispatchEvent(new Event('load')); },
        function(){ go.disabled = false; msg.textContent = navigator.onLine ? 'Couldn\'t load the coach. Try again, or type instead.' : 'You\'re offline. Connect to the internet, then try again.'; });
    });
  }
  // Runs when the window opens or closes, on Type | Talk, and on a teen/adult switch: Rome listens and speaks only while his screen shows.
  var was = null;
  function sync(){
    var on = talking(), type = !$('panel').hidden && $('talk').hidden;
    $('sub').hidden = !!o.id() && !$('talk').hidden;   // the 18+ voice isn't Rome
    if(rome && on !== was){ window.SharpBasicsRome.setMode(on ? 'talk' : 'type'); was = on; if(!on){ deaf(); quiet(); } }
    if(on && !rome) loadRome().catch(function(){ var g = $('el').querySelector('.co-gate'); if(g && g.sharpFail) g.sharpFail(); });
    if(type) fill();   // what was asked out loud is in the chat too
  }
  function guard(){
    gate(); addEventListener('sharp-who', function(){ gate(); sync(); });
    // Only the voice widget that voice.js made after a yes may be in there. Anything else goes, and the question comes back.
    var box = $('el');
    new MutationObserver(function(){ [].forEach.call(box.querySelectorAll('elevenlabs-convai'), function(e){ if(!e.sharpOk || !o.id()) e.remove(); }); if(rome || !box.querySelector('elevenlabs-convai,.co-gate')){ if(o.id() ? !box.querySelector('elevenlabs-convai,.co-gate') : box.querySelector('.co-gate')) gate(); } }).observe(box, { childList: true });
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
    var host = document.getElementById('sb-money-coach'); root = host && host.shadowRoot;
    var need = ['launcher', 'panel', 'msgs', 'chips', 'input', 'foot', 'talk', 'talk-sub', 'talk-title', 'sub', 'el'];
    if(!root || !window.SharpBasicsCoach || !need.every($)){ if(host) host.remove(); return null; }
    el('style', null, (CSS + COACH_CSS).replace(/~/g, P).replace('BASE_', o.base), root);
    var foot = $('foot'); foot.textContent = 'AI can be wrong. What you type is sent to an AI to answer. Don\'t type private details. ';
    var nb = el('button', 'co-new', 'New chat', foot); nb.type = 'button'; nb.addEventListener('click', fresh);
    $('input').maxLength = 500; $('sub').textContent = 'with Rome';
    fill();
    guard();
    var panel = $('panel');
    var ob = new MutationObserver(function(){ html.classList.toggle('co-coach-open', !panel.hidden); sync(); }), at = { attributes: true, attributeFilter: ['hidden'] }; ob.observe(panel, at); ob.observe($('talk'), at);
    // The button hides while the window is open, and while the home page's big button is on screen.
    var html = document.documentElement, hide = function(){ host.classList.toggle('co-hide', html.classList.contains('co-hide') || html.classList.contains('co-coach-open')); };
    new MutationObserver(hide).observe(html, { attributes: true, attributeFilter: ['class'] }); hide();
    // Keep the button above bars stuck to the bottom of the page (a lesson's Previous / Next, the budget summary), so it never covers them.
    var raf = 0, up = 0;
    function lift(){
      raf = 0; var r = $('launcher').getBoundingClientRect(), need = 0; if(!r.width) return;
      [r.left + 4, r.left + r.width / 2].forEach(function(x){ document.elementsFromPoint(x, innerHeight - 6).some(function(e){
        for(var n = e; n && n !== document.body && n !== html; n = n.parentElement){ if(n === host || n.id === 'sharp-wait') return false;
          if(/fixed|sticky/.test(getComputedStyle(n).position)){ var b = n.getBoundingClientRect(); if(b.bottom >= innerHeight - 40 && b.height < innerHeight / 3) need = Math.max(need, innerHeight - b.top - 4); return true; } }
        return false; }); });
      if(need !== up){ up = need; host.style.setProperty('--co-lift', up + 'px'); }
    }
    function later(){ if(!raf) raf = requestAnimationFrame(lift); }
    addEventListener('scroll', later, { passive: true }); addEventListener('resize', later); addEventListener('hashchange', function(){ setTimeout(later, 60); }); setTimeout(later, 100); setTimeout(later, 800);
    var w = window.SharpBasicsCoach; return { open: function(m, q){ w.open(m, q); }, close: function(){ if(!panel.hidden) w.close(); } };
  }
  return script(o.url, API, 'data-sb-coach').then(function(){
    try{ return setUp(); }catch(e){ console.warn('coach', e); var h = document.getElementById('sb-money-coach'); if(h) h.remove(); return null; }
  }, function(){ return null; });
};
})();
