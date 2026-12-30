/* Who the visitor is: a teen (13-17) or an adult (18+), picked in the 60-second demo or in any page's footer.
   Saved on this device only (localStorage 'sharp-who'). Sets <html data-who="teen|adult"> so pages can show the right
   lines (.who-teen / .who-adult), and gives scripts window.SharpWho.get(). Nothing chosen = the teen version (Sharp's
   original). On the home page, teens get teen-sized example numbers in the Spending check. Load it before tools.js. */
(function(){
"use strict";
function get(){ try{ var w = localStorage.getItem('sharp-who'); return w === 'adult' || w === 'teen' ? w : ''; }catch(e){ return ''; } }
function set(w){ try{ if(w === 'adult' || w === 'teen') localStorage.setItem('sharp-who', w); }catch(e){} document.documentElement.setAttribute('data-who', w);
  try{ window.dispatchEvent(new Event('sharp-who')); }catch(e){} }   // the coach (voice.js) and the footer switch follow at once
window.SharpWho = { get: get, set: set, isAdult: function(){ return get() === 'adult'; } };
var who = get(); if(who) document.documentElement.setAttribute('data-who', who);
// Halal mode (owner chose it 2026-12-12): an optional setting for Muslims, saved on this device only ('sharp-halal' = 'on').
// Sets <html data-halal="on">; pages show .halal-on lines and hide .halal-off ones. 
// Rome's AI is told only after a second, separate yes ('sharp-halal-ai' = 'on', owner 2026-12-30); turning Halal mode off removes that yes.
function halal(){ try{ return localStorage.getItem('sharp-halal') === 'on'; }catch(e){ return false; } }
window.SharpHalal = { on: halal, set: function(v){ try{ if(v) localStorage.setItem('sharp-halal', 'on'); else { localStorage.removeItem('sharp-halal'); localStorage.removeItem('sharp-halal-ai'); } }catch(e){}
  if(v) document.documentElement.setAttribute('data-halal', 'on'); else document.documentElement.removeAttribute('data-halal'); },
  ai: function(){ try{ return halal() && localStorage.getItem('sharp-halal-ai') === 'on'; }catch(e){ return false; } },
  setAi: function(v){ try{ if(v && halal()) localStorage.setItem('sharp-halal-ai', 'on'); else localStorage.removeItem('sharp-halal-ai'); }catch(e){} } };
if(halal()) document.documentElement.setAttribute('data-halal', 'on');
// Home: which example fits (the 3 pills): teen / first job (the default), college, or full-time adult. Saved as 'sharp-preset'.
// College uses the app's 18+ version everywhere else, with student-sized numbers here.
var inc0 = document.getElementById('s-income'), HD = {}, preset = '', plan = '';
var FIELDS = ['income', 'housing', 'bills', 'food', 'transport', 'eat', 'shop', 'subs', 'fun', 'save'];
if(inc0){
  try{ HD = JSON.parse(localStorage.getItem('sharp-home') || '{}'); if(!HD || typeof HD !== 'object' || Array.isArray(HD)) HD = {}; preset = localStorage.getItem('sharp-preset') || ''; }catch(e){ HD = {}; }
  // A plan link (#plan=...): numbers only, checked one by one. On a new device it's saved there.
  var m = /^#plan=(teen|college|adult)_(car|pay|college|fund|own)((?:_\d{1,7}(?:\.\d{1,2})?){12})$/.exec(location.hash);
  if(m){
    var v = m[3].slice(1).split('_').map(Number), has = HD.nums || HD.goal || (Array.isArray(HD.logs) && HD.logs.length);
    // Never overwrite a plan this device already has (check-ins would be lost): then the link just opens the saved plan.
    if(!has){
      preset = m[1]; HD = { nums: {}, goal: { k: m[2], t: Math.max(1, v[0]), s: v[1] }, logs: [] };
      HD.nums[preset] = {}; FIELDS.forEach(function(f, i){ HD.nums[preset][f] = Math.min(1e6, v[i + 2]); });
      who = preset === 'teen' ? 'teen' : 'adult'; set(who);
      try{ localStorage.setItem('sharp-preset', preset); localStorage.setItem('sharp-home', JSON.stringify(HD)); }catch(e){}
    } else plan = 'kept';
    try{ history.replaceState(null, '', location.pathname + '?home'); }catch(e){}
  }
  // The preset always follows the teen/adult choice made elsewhere (demo, footer).
  if(who === 'adult'){ if(preset !== 'college') preset = 'adult'; } else preset = 'teen';
  var g = HD.goal; if(g && !(isFinite(g.t) && g.t > 0 && isFinite(g.s) && g.s >= 0)) delete HD.goal;
  window.SharpHome = { data: HD, preset: preset, fields: FIELDS, mine: false, kept: plan === 'kept', load: loadPreset };
  loadPreset(preset);
}
// Fills the home page's boxes for one starting point: the visitor's saved numbers, else the demo's, else the example.
// home.js calls it again when a pill is tapped, so nothing reloads.
function loadPreset(k){
  var H = window.SharpHome, w = k === 'teen' ? 'teen' : 'adult', src = document.getElementById('s-src');
  var EX = {
    teen:    { income: 600, housing: 0, bills: 30, food: 0, transport: 60, eat: 120, shop: 60, subs: 20, fun: 30, save: 90 },
    college: { income: 1000, housing: 300, bills: 50, food: 150, transport: 70, eat: 150, shop: 60, subs: 30, fun: 50, save: 60 },
    adult:   { income: 3200, housing: 1100, bills: 280, food: 350, transport: 220, eat: 380, shop: 220, subs: 60, fun: 140, save: 200 }
  }[k];
  var put = function(id, v){ var i = document.getElementById(id); if(i){ i.value = v; i.defaultValue = v; } };
  FIELDS.forEach(function(f){ put('s-' + f, EX[f]); });
  var L = { income: k === 'adult' ? 'Take-home pay a month ($)' : 'Money you get a month ($)', housing: k === 'college' ? 'Rent or dorm' : 'Rent or mortgage', bills: k === 'teen' ? 'Phone and bills' : 'Bills (phone, power, insurance)', food: k === 'teen' ? 'Food at home' : 'Groceries' };
  Object.keys(L).forEach(function(f){ var i = document.getElementById('s-' + f), lb = i && i.parentNode; if(lb && lb.firstChild && lb.firstChild.nodeType === 3) lb.firstChild.nodeValue = L[f]; });
  H.preset = k; H.mine = false; window.SharpDemoNums = null; if(src) src.textContent = 'Example numbers: change them to yours.';
  var mine = HD.nums && HD.nums[k];
  if(mine && typeof mine === 'object' && mine.income > 0){
    FIELDS.forEach(function(f){ var x = +mine[f]; put('s-' + f, isFinite(x) && x >= 0 ? Math.min(1e6, x) : 0); });
    H.mine = true; if(src) src.textContent = 'Your saved numbers.'; return;
  }
  // The 60-second demo's numbers carry into the home Spending check (owner, 2026-11-28: "carry the demo's numbers into the app,
  // and clearly label any remaining example data"): the money a month and the one thing the visitor set in demo step 1. The other
  // rows are the example, scaled to that money (to the nearest $5); tools.js and the "Your numbers" note say which is which.
  // Only for the same teen/adult choice. Read from this device only (localStorage 'sharp-demo-nums', written by demo/demo.js).
  var D = null; try{ D = JSON.parse(localStorage.getItem('sharp-demo-nums') || 'null'); }catch(e){}
  var ROW = { food: 's-eat', eat: 's-eat', games: 's-fun', fun: 's-fun', clothes: 's-shop', shop: 's-shop', rides: 's-transport', subs: 's-subs' };
  var NAME = { food: 'food and snacks out', eat: 'eating out', games: 'games and apps', fun: 'going out and fun', clothes: 'clothes and shoes', shop: 'shopping', rides: 'rides and delivery', subs: 'subscriptions' };
  if(k !== 'college' && D && D.who === w && get() === w && isFinite(D.inc) && D.inc > 0 && D.inc <= 1e6 && ROW.hasOwnProperty(D.cat) && isFinite(D.sp) && D.sp >= 0){
    var inc = Math.round(D.inc), sp = Math.round(Math.min(D.sp, D.inc));
    // Scale the other example rows to the demo's money, but never past what's left after the demo's category, so the
    // example never invents overspending the visitor didn't choose (rounded down to $5).
    var rest = ['s-housing', 's-bills', 's-food', 's-transport', 's-eat', 's-shop', 's-subs', 's-fun', 's-save'].filter(function(id){ return id !== ROW[D.cat] && document.getElementById(id); });
    var base = rest.reduce(function(t, id){ return t + (+document.getElementById(id).value || 0); }, 0);
    var r = Math.min(D.inc / (+inc0.value || 1), base > 0 ? Math.max(0, inc - sp) / base : 1);
    rest.forEach(function(id){ put(id, Math.floor((+document.getElementById(id).value || 0) * r / 5) * 5); });
    put('s-income', inc); put(ROW[D.cat], sp);
    window.SharpDemoNums = { inc: inc, sp: sp, row: ROW[D.cat] };
    if(src) src.textContent = 'From your demo: $' + inc.toLocaleString() + ' a month and $' + sp.toLocaleString() + ' on ' + NAME[D.cat] + '. The other rows are examples: change them to yours.';
  }
}
})();
