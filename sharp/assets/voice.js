/* The "Sharp Basics Coach" buttons on every page, and the one Type | Talk window they open (coach.js).
   - Type is Rome for everyone (agent.js, or cherry-offline.js while the AI is off).
   - Talk is Rome (the browser's own speech tools), or for 18+ (picked "adult" or "college") the Sharp Basics Money Coach on ElevenLabs
     (config.js COACH). Its widget loads only after a tap on a button that says 18+ and that it's recorded. ElevenLabs doesn't allow apps
     for under-18s without written approval.
   - If the window can't load (offline, blocked), the plain typed chat opens instead.
   - No microphone is asked for until a visitor taps it. The old Vapi phone calls were removed on 2026-12-22 (owner's yes).
   - Everything shown is set with textContent only. */
(function(){
"use strict";
if(window.__sharpVoice) return; window.__sharpVoice = true;
var me = document.currentScript && document.currentScript.src;
var base = me ? me.replace(/assets\/voice\.js(\?.*)?$/, '') : '/';

function load(src){ return new Promise(function(ok, bad){ var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = bad; document.head.appendChild(s); }); }
function el(tag, cls, text, parent){ var e = document.createElement(tag); if(cls) e.className = cls; if(text != null) e.textContent = text; if(parent) parent.appendChild(e); return e; }

// The ElevenLabs coach: exact version, checked by its fingerprint (integrity), from unpkg.com. To update: new version + new sha384.
var EL = { src: 'https://unpkg.com/@elevenlabs/convai-widget-embed@0.32.0/dist/index.js', sri: 'sha384-Z4eTB9B/wAMH2sE+6jUwPtgGUXx/r88dND0wQQowiplWk+xxSoLcMVFjaRjTW2v7' };
function coachId(){
  var c = window.NP_CONFIG && window.NP_CONFIG.COACH, w = ''; try{ w = localStorage.getItem('sharp-who') || ''; }catch(e){}
  return c && /^agent_[a-z0-9]+$/.test(c.agentId || '') && (w === 'adult' || c.teens === true) ? c.agentId : '';
}
var coachP = null;
function coach(id, say, into){
  if(into.querySelector('elevenlabs-convai')) return Promise.resolve();
  if(!coachP) coachP = window.customElements && customElements.get('elevenlabs-convai') ? Promise.resolve() : new Promise(function(ok, bad){
    var s = document.createElement('script'); s.src = EL.src; s.integrity = EL.sri; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = bad; document.head.appendChild(s); });
  say('Loading the coach…');
  return coachP.then(function(){
    if(!coachId()) return;   // switched to teen while it was loading
    var e = document.createElement('elevenlabs-convai'), at = { 'agent-id': id, 'avatar-orb-color-1': '#22d3ee', 'avatar-orb-color-2': '#ffd43b', 'always-expanded': 'true',
      'action-text': 'Sharp Basics Coach', 'start-call-text': 'Start talking', 'worklet-path-raw-audio-processor': base + 'assets/vendor/el-mic.js', 'worklet-path-audio-concat-processor': base + 'assets/vendor/el-out.js', 'worklet-path-libsamplerate': base + 'assets/vendor/el-rate.js' };
    Object.keys(at).forEach(function(k){ e.setAttribute(k, at[k]); }); e.sharpOk = true; into.appendChild(e);
  }, function(){ coachP = null; throw new Error('load'); });
}
// Count how often Rome's Talk is used, for the owner's daily report (one total per day, nothing about who).
function talked(){ try{ fetch(base + 'api/voice-stat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"e":"start"}', keepalive: true }).catch(function(){}); }catch(x){} }

function build(){
  var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = base + 'assets/voice.css'; document.head.appendChild(css);
  // This button shows only until the window's own one is ready, or if it can't load.
  var btn = el('button', 'vo-launch', null, document.body); btn.type = 'button';
  el('span', 'vo-lface', 'R', btn).setAttribute('aria-hidden', 'true'); el('span', null, 'Ask the Coach', btn);
  // Rome also sits in every page's top bar, so Rome is the first thing people see.
  var bar = document.querySelector('.site-head .wrap'), hb = null;
  if(bar){
    hb = el('button', 'vo-head', null, null); hb.type = 'button'; hb.setAttribute('aria-label', 'Sharp Basics Coach: type or talk');
    el('span', 'vo-hface', 'R', hb).setAttribute('aria-hidden', 'true'); el('span', 'vo-ht', 'Coach', hb);
    var sp = bar.querySelector('.spacer'); bar.insertBefore(hb, sp ? sp.nextSibling : null);
  }

  var c = window.NP_CONFIG, win = null, winP = /^https:\/\//.test(c.COACH.widget || '') ? load(base + 'assets/coach.js').then(function(){
    return window.SharpCoachWindow({ url: c.COACH.widget, rome: (c.ROME && c.ROME.widget) || '', base: base, id: coachId, voice: coach, talked: talked });
  }).then(function(w){ win = w; if(w) document.documentElement.classList.add('co-on'); return w; }).catch(function(){ return null; }) : Promise.resolve(null);
  // Open the coach on Type; with a question (the home page's starter buttons), ask it straight away. Waits up to 2 seconds for the window,
  // saying "Opening your coach…" so a tap never looks like it did nothing.
  function wait(t){
    if(window.SharpWait){ window.SharpWait(t); return; }
    var d = document.getElementById('sharp-wait'); if(!t){ if(d) d.remove(); return; }
    if(!d){ d = el('div', 'vo-wait', null, document.body); d.id = 'sharp-wait'; d.setAttribute('role', 'status'); } d.textContent = t;
  }
  function typed(q){
    var use = function(w){ if(w) w.open('type', q || undefined); else plain(q); };
    if(win){ use(win); return; }
    var t, late = new Promise(function(ok){ t = setTimeout(function(){ ok(null); }, 2000); }); wait('Opening your coach…');
    Promise.race([winP, late]).then(function(w){ clearTimeout(t); wait(''); use(w); });
  }
  function plain(q){
    if(window.SharpAgent){ if(q) window.SharpAgent.ask(q); else window.SharpAgent.open(); return; }
    // The AI is off: Rome answers from Sharp's own lessons on this device.
    (window.SharpCherryOffline ? Promise.resolve() : load(base + 'assets/cherry-offline.js')).then(function(){ if(q) window.SharpCherryOffline.ask(q); else window.SharpCherryOffline.open(); }, function(){ wait('Couldn\'t open the coach. Check your internet, then tap again.'); setTimeout(wait, 6000, ''); });
  }
  function show(){ typed(''); }
  btn.addEventListener('click', show);
  if(hb) hb.addEventListener('click', show);
  // Any button marked data-cherry opens the window; data-cherry-off hides while Rome is here (to make room).
  function wire(root){ [].forEach.call(root.querySelectorAll('[data-cherry]'), function(b){ if(b.__ch) return; b.__ch = true; b.hidden = false; b.addEventListener('click', function(e){ e.preventDefault(); show(); }); }); }
  wire(document); [].forEach.call(document.querySelectorAll('[data-cherry-off]'), function(b){ b.hidden = true; });
  window.SharpCherry = { wire: wire, open: show, ask: typed };
  var tap = window.SharpTapped; if(tap){ window.SharpTapped = false; wait(''); typed(tap === true ? '' : tap); }   // tapped before this file was ready (tap.js)
  // While the home page's big button, or the main screen's coach button, is on screen, hide the floating one so there's only one.
  var big = document.querySelectorAll('.hm-talk .ch-btn, .go-c [data-cherry]');
  if(big.length && 'IntersectionObserver' in window){
    var seen = new Set();
    var io = new IntersectionObserver(function(es){ es.forEach(function(x){ x.isIntersecting ? seen.add(x.target) : seen.delete(x.target); }); btn.classList.toggle('vo-hide', seen.size > 0); document.documentElement.classList.toggle('co-hide', seen.size > 0); });
    [].forEach.call(big, function(b){ io.observe(b); });
  }
  document.documentElement.classList.add('vo-on');      // the chat button hides: Rome is the one helper
}
// Pages that don't load config.js get it here, so the settings live in one place.
(window.NP_CONFIG ? Promise.resolve() : load(base + 'config.js').catch(function(){})).then(function(){
  if(!window.NP_CONFIG || !window.NP_CONFIG.COACH) return; if(document.body) build(); else document.addEventListener('DOMContentLoaded', build); });
})();
