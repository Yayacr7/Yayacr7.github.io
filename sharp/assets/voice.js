/* The "Sharp Basics Coach" button and panel, on every page.
   - 18+ (picked "adult" or "college"): voice is the Sharp Basics Money Coach (ElevenLabs, config.js COACH). Its widget loads only
     after a tap on a button that says 18+ and that it's recorded. ElevenLabs doesn't allow apps for under-18s without written approval.
   - Everyone else: voice is Rome (a Vapi voice assistant). Typing is Rome for everyone (agent.js, or cherry-offline.js).
   - Both live in one window, Type | Talk: the owner's "sharpbasics-coach" widget, set up by coach.js. This file's own panel is the
     call screen for Rome, and the fallback when that widget can't load.
   - Shows only when a Vapi PUBLIC key is set in config.js (VOICE.vapiPublicKey).
   - Nothing loads and no microphone is asked for until a visitor taps the button.
   - The Vapi Web SDK is bundled in assets/vendor/vapi.js (built from @vapi-ai/web), loaded on that first tap.
   - Everything shown is set with textContent only. */
(function(){
"use strict";
if(window.__sharpVoice) return; window.__sharpVoice = true;
var me = document.currentScript && document.currentScript.src;
var base = me ? me.replace(/assets\/voice\.js(\?.*)?$/, '') : '/';
var ASSISTANT = 'f4edd544-1aaa-48c7-bd49-d46314e54e73';     // the owner's Rome assistant in Vapi (config.js VOICE.assistantId wins)
var vapi = null, state = 'idle', ui = null, timer = 0, started = 0;

function load(src){ return new Promise(function(ok, bad){ var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = bad; document.head.appendChild(s); }); }
function cfg(){ var c = window.NP_CONFIG && window.NP_CONFIG.VOICE; return c && typeof c.vapiPublicKey === 'string' ? c : null; }
// Pages that don't load config.js get it here, so the key lives in one place.
function getConfig(){ return window.NP_CONFIG ? Promise.resolve(cfg()) : load(base + 'config.js').then(cfg, function(){ return null; }); }

function el(tag, cls, text, parent){ var e = document.createElement(tag); if(cls) e.className = cls; if(text != null) e.textContent = text; if(parent) parent.appendChild(e); return e; }

// The ElevenLabs coach: exact version, checked by its fingerprint (integrity), from unpkg.com. To update: new version + new sha384.
var EL = { src: 'https://unpkg.com/@elevenlabs/convai-widget-embed@0.32.0/dist/index.js', sri: 'sha384-Z4eTB9B/wAMH2sE+6jUwPtgGUXx/r88dND0wQQowiplWk+xxSoLcMVFjaRjTW2v7' };
function coachId(){
  var c = window.NP_CONFIG && window.NP_CONFIG.COACH, w = ''; try{ w = localStorage.getItem('sharp-who') || ''; }catch(e){}
  return c && /^agent_[a-z0-9]+$/.test(c.agentId || '') && (w === 'adult' || c.teens === true) ? c.agentId : '';
}
var coachP = null;
function coach(id, say, into){
  if((into || document).querySelector('elevenlabs-convai')) return Promise.resolve();
  if(!coachP) coachP = window.customElements && customElements.get('elevenlabs-convai') ? Promise.resolve() : new Promise(function(ok, bad){
    var s = document.createElement('script'); s.src = EL.src; s.integrity = EL.sri; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = bad; document.head.appendChild(s); });
  say('Loading the coach…');
  return coachP.then(function(){
    if(!coachId()) return;   // switched to teen while it was loading
    var e = document.createElement('elevenlabs-convai'), at = { 'agent-id': id, 'avatar-orb-color-1': '#22d3ee', 'avatar-orb-color-2': '#ffd43b',
      'action-text': 'Sharp Basics Coach', 'start-call-text': 'Start talking', 'worklet-path-raw-audio-processor': base + 'assets/vendor/el-mic.js', 'worklet-path-audio-concat-processor': base + 'assets/vendor/el-out.js', 'worklet-path-libsamplerate': base + 'assets/vendor/el-rate.js' };
    if(into) at['always-expanded'] = 'true'; else { at['default-expanded'] = 'true'; at.dismissible = 'true'; }
    Object.keys(at).forEach(function(k){ e.setAttribute(k, at[k]); }); e.sharpOk = true; (into || document.body).appendChild(e); if(!into) document.documentElement.classList.add('el-on');
  }, function(){ coachP = null; throw new Error('load'); });
}

function build(){
  var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = base + 'assets/voice.css'; document.head.appendChild(css);
  var btn = el('button', 'vo-launch', null, document.body); btn.type = 'button';
  var lf = el('span', 'vo-lface', 'R', btn); lf.setAttribute('aria-hidden', 'true'); el('span', 'vo-dot', null, lf);
  el('span', null, 'Ask the Coach', btn);
  // Rome also sits in every page's top bar, so Rome is the first thing people see.
  var bar = document.querySelector('.site-head .wrap'), hb = null;
  if(bar){
    hb = el('button', 'vo-head', null, null); hb.type = 'button'; hb.setAttribute('aria-label', 'Sharp Basics Coach: talk or type');
    el('span', 'vo-hface', 'R', hb).setAttribute('aria-hidden', 'true'); el('span', 'vo-ht', 'Coach', hb);
    var sp = bar.querySelector('.spacer'); bar.insertBefore(hb, sp ? sp.nextSibling : null);
  }

  var box = el('section', 'vo-panel', null, document.body); box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-labelledby', 'vo-title');
  var top = el('div', 'vo-top', null, box);
  var face = el('div', 'vo-face', null, top); face.setAttribute('aria-hidden', 'true'); el('span', null, 'R', face);
  var tt = el('div', null, null, top);
  el('p', 'vo-title', 'Sharp Basics Coach', tt).id = 'vo-title';
  var status = el('p', 'vo-status', 'Ready', tt); status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
  var clock = el('p', 'vo-clock', '0:00', top); clock.setAttribute('aria-hidden', 'true');
  var bars = el('div', 'vo-bars', null, box); bars.setAttribute('aria-hidden', 'true');
  for(var i = 0; i < 24; i++) el('i', null, null, bars);
  // Before a call: choose to call Rome or type to Rome (typing is the AI chat, assets/agent.js, when the AI is on).
  var pick = el('div', 'vo-row vo-pick', null, box);
  var call = el('button', 'vo-btn go', 'Call Rome', pick); call.type = 'button';
  var cid = coachId();
  var type = el('button', 'vo-btn', 'Type instead', pick); type.type = 'button';
  var shut = el('button', 'vo-btn', 'Close', pick); shut.type = 'button';
  var row = el('div', 'vo-row vo-live', null, box);
  var mute = el('button', 'vo-btn', 'Mute', row); mute.type = 'button'; mute.setAttribute('aria-pressed', 'false');
  var end = el('button', 'vo-btn end', 'End call', row); end.type = 'button';
  var note = el('p', 'vo-note', '', box), hello = '';
  // Which coach: ElevenLabs is 18+ only, everyone else gets Rome. Runs again when someone switches teen/adult without a reload
  // (the home page's pills), so a teen is never left with the 18+ coach.
  function fit(){
    cid = coachId(); call.textContent = cid ? 'I\'m 18+: talk now' : 'Call Rome';
    note.textContent = cid ? 'Talking uses ElevenLabs. It records and stores what you say and may share it with its service providers. Don\'t share private details. AI can be wrong.' :
      'Talking uses Vapi: your voice goes to Rome only during the call. Don\'t share private details. AI can be wrong.';
    hello = cid ? 'Talk out loud, or type your question.' : 'Rome is your coach. Call him, or type your question.';
    if(!cid){ var w = document.querySelector('elevenlabs-convai'); if(w){ w.remove(); document.documentElement.classList.remove('el-on'); } }
    if(ui && state === 'idle') status.textContent = hello;
  }
  fit(); addEventListener('sharp-who', fit);

  // The combined Type + Talk window (coach.js). Until it's ready, wait a moment; if it can't load (offline, blocked), this panel is used.
  // Rome's own window (bottom left) opens for every "Talk to Rome" button; the coach's (bottom right) for every coach button.
  var win = null, romeWin = null, winP = new Promise(function(ok){
    var c = window.NP_CONFIG && window.NP_CONFIG.COACH; if(!c || !/^https:\/\//.test(c.widget || '')){ ok(null); return; }
    var s = document.createElement('script'); s.src = base + 'assets/coach.js'; s.onerror = function(){ ok(null); };
    s.onload = function(){ window.SharpCoachWindow({ url: c.widget, base: base, id: coachId, voice: coach, call: function(){ window.SharpVoice.start(); } }).then(function(w){ win = w; if(w) document.documentElement.classList.add('co-on'); ok(w); }, function(){ ok(null); }); };
    document.head.appendChild(s);
  });
  winP.then(function(){
    var r = window.NP_CONFIG && window.NP_CONFIG.ROME;
    if(window.SharpRomeWindow && r && /^https:\/\//.test(r.widget || '')) window.SharpRomeWindow({ url: r.widget, base: base }).then(function(w){ romeWin = w; });
  });
  function coachWin(use, plain){
    if(state !== 'idle'){ plain(); return; }   // on a call with Rome: show the call, with End call
    if(win){ use(win); return; }
    var t, late = new Promise(function(ok){ t = setTimeout(function(){ ok(null); }, 3000); });
    Promise.race([winP, late]).then(function(w){ clearTimeout(t); if(w) use(w); else plain(); });
  }
  function show(e){
    var b = e && e.currentTarget; if(romeWin && state === 'idle' && b && b.matches && b.matches('[data-cherry]') && /\bRome\b/.test(b.textContent)){ box.hidden = true; romeWin.open('type'); return; }
    coachWin(function(w){ box.hidden = true; w.open('type'); }, panelShow); }
  function panelShow(){
    if(!box.hidden && state === 'idle'){ box.hidden = true; return; }
    box.hidden = false; (state === 'idle' ? call : end).focus();
  }
  btn.addEventListener('click', show);
  if(hb) hb.addEventListener('click', show);
  // Any button marked data-cherry opens this panel; data-cherry-off hides while Rome is here (to make room).
  function wire(root){ [].forEach.call(root.querySelectorAll('[data-cherry]'), function(b){ if(b.__ch) return; b.__ch = true; b.hidden = false; b.addEventListener('click', function(e){ e.preventDefault(); show(e); }); }); }
  wire(document); [].forEach.call(document.querySelectorAll('[data-cherry-off]'), function(b){ b.hidden = true; });
  // Open the typed coach; with a question (the home page's starter buttons), ask it straight away.
  function typed(q){ coachWin(function(w){ box.hidden = true; w.open('type', q || undefined); }, function(){ typedPlain(q); }); }
  function typedPlain(q){
    if(window.SharpAgent){ box.hidden = true; if(q) window.SharpAgent.ask(q); else window.SharpAgent.open(); return; }
    box.hidden = true;   // the AI is off: Rome answers from Sharp's own lessons on this device
    var go = function(){ if(q) window.SharpCherryOffline.ask(q); else window.SharpCherryOffline.open(); };
    if(window.SharpCherryOffline){ go(); return; }
    var sc = document.createElement('script'); sc.src = base + 'assets/cherry-offline.js';
    sc.onload = go; document.head.appendChild(sc);
  }
  window.SharpCherry = { wire: wire, open: show, ask: typed };
  type.addEventListener('click', function(){ typed(''); });
  call.addEventListener('click', function(){
    if(!cid){ start(); return; }
    call.disabled = true;
    coach(cid, function(t){ status.textContent = t; }).then(function(){ box.hidden = true; status.textContent = hello; }, function(){ status.textContent = navigator.onLine ? 'Couldn\'t load the coach. Try again, or type instead.' : 'You\'re offline. Connect to the internet, then try again.'; })
      .then(function(){ call.disabled = false; });
  });
  shut.addEventListener('click', stop);
  end.addEventListener('click', stop);
  mute.addEventListener('click', function(){
    if(!vapi) return; var m = !vapi.isMuted(); vapi.setMuted(m);
    mute.textContent = m ? 'Unmute' : 'Mute'; mute.setAttribute('aria-pressed', String(m));
  });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && state !== 'idle') stop(); });
  // Any other "Speak with Rome" button on a page (marked data-voice) starts the same call.
  var inPage = [].slice.call(document.querySelectorAll('[data-voice]'));
  inPage.forEach(function(b){ b.hidden = false; b.addEventListener('click', function(e){ e.preventDefault(); if(state === 'idle') start(); }); });
  // While a page's own Rome button is on screen, hide the floating one so there's only one.
  inPage = inPage.concat([].slice.call(document.querySelectorAll('.hm-talk [data-cherry]')));
  if(inPage.length && 'IntersectionObserver' in window){
    var seen = new Set();
    var io = new IntersectionObserver(function(es){ es.forEach(function(x){ x.isIntersecting ? seen.add(x.target) : seen.delete(x.target); }); btn.classList.toggle('vo-hide', seen.size > 0 && state === 'idle'); document.documentElement.classList.toggle('co-hide', seen.size > 0); });
    inPage.forEach(function(b){ io.observe(b); });
  }
  ui = { btn: btn, box: box, status: status, clock: clock, bars: [].slice.call(bars.children), mute: mute, end: end };
  set('idle', hello);
  document.documentElement.classList.add('vo-on');      // the chat button hides: Rome is the one helper
  window.SharpVoice = { start: function(){ box.hidden = false; if(cid){ call.focus(); return; } if(state === 'idle') start(); } };
}
// Count calls and minutes for the owner's daily report (totals only, nothing about the caller).
function count(e, s){ try{ fetch(base + 'api/voice-stat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ e: e, s: s }), keepalive: true }).catch(function(){}); }catch(x){} }

function set(s, text){
  state = s; ui.status.textContent = text;
  ui.box.className = 'vo-panel ' + s; ui.btn.classList.toggle('live', s !== 'idle'); if(s !== 'idle') ui.btn.classList.remove('vo-hide');
  ui.mute.disabled = s !== 'live' && s !== 'talking';
}
function tick(){ var t = Math.floor((Date.now() - started) / 1000); ui.clock.textContent = Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }
function level(v){ ui.bars.forEach(function(b, i){ var k = Math.max(.08, Math.min(1, v * 2.2 * (0.6 + 0.4 * Math.sin(i * 1.7 + Date.now() / 140)))); b.style.transform = 'scaleY(' + k.toFixed(2) + ')'; }); }

function start(){
  ui.box.hidden = false; set('connecting', 'Connecting… allow the microphone if asked.');
  ui.mute.textContent = 'Mute'; ui.mute.setAttribute('aria-pressed', 'false');
  getConfig().then(function(c){
    if(!c || !c.vapiPublicKey) throw new Error('nokey');
    return (window.SharpVapi ? Promise.resolve() : load(base + 'assets/vendor/vapi.js')).then(function(){
      if(!vapi){
        vapi = new window.SharpVapi(c.vapiPublicKey, undefined, { avoidEval: true, alwaysIncludeMicInPermissionPrompt: true });
        vapi.on('call-start', function(){ started = Date.now(); count('start'); clearInterval(timer); timer = setInterval(tick, 500); set('live', 'Listening. Say hi to Rome.'); });
        vapi.on('speech-start', function(){ if(state !== 'idle') set('talking', 'Rome is talking…'); });
        vapi.on('speech-end', function(){ if(state !== 'idle') set('live', 'Listening…'); });
        vapi.on('volume-level', level);
        vapi.on('call-end', function(){ ended('Call ended. Tap "Call Rome" to call again.'); });
        vapi.on('error', function(e){ console.warn('voice error', e); ended(message(e)); });
      }
      // The owner's own Rome assistant (VOICE.appBrain false): use its prompt, voice and first message exactly as set in Vapi.
      // The app only fills two optional placeholders the owner can put in the Vapi prompt: {{today}} and {{sharp_who}}
      // ("teen", "adult" or "not said": the one word the privacy policy says calls are told).
      if(!c.appBrain){
        var w = ''; try{ w = localStorage.getItem('sharp-who') || ''; }catch(e){}
        return vapi.start(c.assistantId || ASSISTANT, { variableValues: { today: new Date().toISOString().slice(0, 10), sharp_who: w === 'teen' || w === 'adult' ? w : 'not said' } });
      }
      // appBrain true (the old way): the app picks a built-in man's voice and sends its own brain,
      // assets/cherry-voice.json (built from dev/cherry-prompt.txt), with every call.
      return fetch(base + 'assets/cherry-voice.json').then(function(r){ return r.json(); }).catch(function(){ return null; }).then(function(b){
        var o = {};
        if(c.voiceId) o.voice = { provider: 'vapi', voiceId: c.voiceId };
        if(b && b.prompt){
          o.firstMessage = b.firstMessage;
          // Speak like he knows: no "my knowledge stops in 2024". For anything recent he calls look_up (Wikipedia via Rome's brain server).
          var brain = window.NP_CONFIG && window.NP_CONFIG.CHERRY_API, api = brain && /^https:\/\//.test(brain) ? String(brain).replace(/\/?$/, '/') : '';
          var note = '\n\nToday\'s date is ' + new Date().toISOString().slice(0, 10) + '. Speak like someone who knows: never talk about your training data, a knowledge cutoff or being an AI model, and never say "as of my last update".' +
            (api ? ' For sports results, news, people, records, releases or anything that may have happened recently, call look_up first, then answer confidently from what it returns. Don\'t say you looked it up.' : ' If you truly don\'t know a recent result, say so in one short line and move on.');
          // Teen or adult, if they picked one in the app (only that word is sent).
          var who = ''; try{ who = localStorage.getItem('sharp-who') || ''; }catch(e){}
          if(who === 'adult') note += ' This caller says they are an adult (18+): talk to them as an adult (their own pay, bills, side business or career) and don\'t tell them to ask a parent; for their own tax, legal or investing decisions, suggest a qualified professional.';
          else if(who === 'teen') note += ' This caller says they are a teen (13 to 17): use teen examples and keep the trusted-adult safety rules.';
          o.model = { provider: 'openai', model: c.model || 'gpt-4.1', temperature: .5, maxTokens: 250, messages: [{ role: 'system', content: b.prompt + note }] };
          if(api) o.model.tools = [{ type: 'function', async: false, server: { url: api + 'api/lookup' },
            function: { name: 'look_up', description: 'Look up current facts: recent sports results, news, people, records, releases, or anything you are unsure of.',
              parameters: { type: 'object', properties: { query: { type: 'string', description: 'A short search, like "2026 FIFA World Cup final"' } }, required: ['query'] } } }];
        }
        return vapi.start(c.assistantId || ASSISTANT, o.voice || o.model ? o : undefined);
      });
    });
  }).catch(function(e){ ended(message(e)); });
}
function message(e){
  var t = String((e && (e.message || (e.error && e.error.message) || e.errorMsg)) || e || '');
  if(t === 'nokey') return 'Rome isn\'t switched on yet.';
  try{ t += ' ' + JSON.stringify(e); }catch(x){}
  if(/origin|forbidden|\b403\b/i.test(t)) return 'Rome\'s phone line is still being set up. Please try again later.';   // Vapi key not yet allowed on this site
  if(/permission|NotAllowed|denied/i.test(t)) return 'Rome needs your microphone. Allow it in your browser settings, then try again.';
  if(!navigator.onLine) return 'You\'re offline. Connect to the internet, then try again.';
  return 'Couldn\'t reach Rome just now. Please try again in a minute.';
}
function ended(text){ if(started && state !== 'idle'){ count('end', (Date.now() - started) / 1000); started = 0; } clearInterval(timer); level(0); set('idle', text); }
function stop(){
  if(state === 'idle'){ ui.box.hidden = true; ui.btn.focus(); return; }
  try{ if(vapi) vapi.stop(); }catch(e){}
  ended('Call ended.');
}
addEventListener('pagehide', function(){ try{ if(vapi && state !== 'idle') vapi.stop(); }catch(e){} });

getConfig().then(function(c){ if(c && c.vapiPublicKey){ if(document.body) build(); else document.addEventListener('DOMContentLoaded', build); } });
})();
