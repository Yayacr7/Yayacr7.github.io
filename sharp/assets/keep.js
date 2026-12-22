/* Keeps what people type (owner, 2026-12-22: "when they leave, make sure it's all saved for them").
   Loaded last on the pages below. Each box is saved in this browser the moment it changes and put back on the next visit.
   Device only (localStorage 'sharp-keep'), never sent. Tools with their own save (home, First $100, Wealth tracker, Road to $1 million,
   Is it worth it?, check-in, match, business plan text) aren't listed here.
   Never add: Scam check text, the private-info checker or sales practice messages. The app promises those aren't kept. */
(function(){
"use strict";
var PAGES = {   // page -> the boxes to keep (id starts with one of these)
  'tools/budget': /^(b|bb|t|tb|g|e)-/, 'tools/money-plan': /^m-/, 'tools/marketing': /^(roas|cac|fn|em)-/, 'tools/idea-check': /^i-/,
  'tools/business-plan': /^(pr|pn)-/, 'tools/negotiation': /^ng-/, 'tools/ai': /^(as|ac|pr)-/, 'tools/investors': /^dr-/,
  'tools/practice': /^pr-skill$/, 'plan': /^pl-(idea|customer|stage|hours|price|cost|goal|worry)$/, 'learn': /^(w20-save$|c-)/
};
var KEY = 'sharp-keep', page = location.pathname.replace(/index\.html$/, '').replace(/^\/|\/$/g, ''), RE = null;
Object.keys(PAGES).forEach(function(k){ if(page === k || page.slice(-k.length - 1) === '/' + k){ page = k; RE = PAGES[k]; } });
if(!RE) return;
function all(){ try{ var v = JSON.parse(localStorage.getItem(KEY) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }catch(e){ return {}; } }
function write(){ if(window.SharpClearing) return true; try{ var a = all(); if(Object.keys(mine).length) a[page] = mine; else delete a[page]; localStorage.setItem(KEY, JSON.stringify(a)); return true; }catch(e){ return false; } }
// A box's name: its id, or (the lesson calculators) its calculator's id + data-k.
function nameOf(el){ if(el.id) return el.id; var k = el.getAttribute('data-k'), box = k && el.closest('[id]'); return box ? box.id + ':' + k : ''; }
var boxes = [].filter.call(document.querySelectorAll('input,select,textarea'), function(el){ return !/^(checkbox|radio|file|password|email|hidden|button|submit)$/.test(el.type) && RE.test(nameOf(el)); });
var saved = all()[page], mine = {};
if(saved && typeof saved === 'object') boxes.forEach(function(el){ var v = saved[nameOf(el)]; if(typeof v === 'string') mine[nameOf(el)] = v.slice(0, 4000); });

// Coming from the home page's "full breakdown": those fresh numbers win over older saved ones.
var src = document.getElementById('bd-src'), fresh = page === 'tools/budget' && src && /^Your numbers from/.test(src.textContent);
if(fresh) boxes.forEach(function(el){ if(/^bb?-/.test(el.id)) mine[el.id] = el.value; });
// Put everything back, top to bottom, and let the page's own code redraw (events from code are never saved again).
boxes.forEach(function(el){
  var v = mine[nameOf(el)]; if(v == null) return;
  var changed = el.value !== v; el.value = v;
  if(el.value !== v && el.tagName === 'SELECT'){ el.selectedIndex = Math.max(0, el.selectedIndex); delete mine[nameOf(el)]; return; }
  if(changed || el.tagName === 'SELECT'){ el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }
});

var line = null, asked = false;
function note(ok){
  var head = document.querySelector('.page-head'); if(!head || page === 'learn') return;
  if(!line){
    line = document.createElement('p'); line.className = 'keep-line fine'; line.setAttribute('role', 'status');
    line.appendChild(document.createElement('span'));
    var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Start over'; line.appendChild(b);
    b.addEventListener('click', function(){ if(!confirm('Clear what you typed on this page and start over?')) return; mine = {}; write(); window.SharpClearing = true; location.reload(); });
    head.appendChild(line);
  }
  line.firstChild.textContent = ok ? '✓ What you type here is saved on this device.' : 'Your browser is blocking storage, so this page can\'t save (private mode?).';
  line.lastChild.hidden = !ok;
}
if(Object.keys(mine).length) note(write());
function keep(e){
  var el = e.target; if(!e.isTrusted && !window.__sharpTest) return; if(boxes.indexOf(el) < 0) return;
  mine[nameOf(el)] = String(el.value).slice(0, 4000); note(write());
  if(asked) return; asked = true;   // ask the browser not to tidy Sharp's data away (Firefox shows a pop-up for this, so not there)
  try{ if(navigator.storage && navigator.storage.persist && !/Firefox/.test(navigator.userAgent)) navigator.storage.persist().catch(function(){}); }catch(x){}
}
document.addEventListener('input', keep, true); document.addEventListener('change', keep, true);
// A page button can change or empty a box too (Clear, Save prompt): keep the saved copy the same as the screen.
function sync(){ var n = false; boxes.forEach(function(el){ var k = nameOf(el); if(mine[k] != null && mine[k] !== el.value){ mine[k] = String(el.value).slice(0, 4000); n = true; } }); if(n) write(); }
document.addEventListener('click', function(){ setTimeout(sync, 0); }); addEventListener('pagehide', sync);
})();
