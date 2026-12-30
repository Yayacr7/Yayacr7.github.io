/* Save a copy / Load a copy: everything Sharp keeps on this device, in one file, so it can move to another device or survive a
   cleared browser. No account, nothing is sent anywhere by Sharp. Added next to "Clear my data" by shell.js.
   Left out on purpose, because files get shared: sign-in, the random device code, chats, and the Halal choices.
   A file is checked before anything is replaced: size, type, and only the names in ITEMS (never anything else). */
(function(){
"use strict";
var box = window.SharpCopyBox; if(!box) return;
var MAX = 2e6, WORDS = { 'sharp-who': /^(teen|adult)$/, 'sharp-preset': /^(teen|college|adult)$/ };
// [what people call it, saved names]
var ITEMS = [
  ['lesson progress', ['mds-progress', 'sharp-last', 'sharp-daily']], ['lesson notes and saved lessons', ['sharp-notes', 'sharp-saved']],
  ['home numbers, goal and check-ins', ['sharp-home', 'sharp-demo-nums', 'sharp-preset', 'sharp-who', 'sharp-checkin']],
  ['money tools', ['sharp-keep', 'sharp-budget-months', 'sharp-ladder', 'sharp-million', 'sharp-wealth', 'sharp-worth']],
  ['First $100 Plan and side hustle match', ['sharp-first100', 'sharp-match']], ['business plans and saved prompts', ['sharp-plan', 'sharp-idea-plan', 'sharp-prompts']],
  ['name, business and goal Rome remembers', ['sharp-cherry-me']]
];
var OK = Object.create(null); ITEMS.forEach(function(g){ g[1].forEach(function(k){ OK[k] = g[0]; }); });
function names(o){ return ITEMS.filter(function(g){ return g[1].some(function(k){ return o[k] != null; }); }).map(function(g){ return g[0]; }); }
function gather(){ var o = {}; Object.keys(OK).forEach(function(k){ try{ var v = localStorage.getItem(k); if(v != null && good(k, v) != null) o[k] = v; }catch(e){} }); return o; }
// One saved value: the exact words allowed, or JSON with any HTML tag made harmless. null = not usable.
function safe(x){
  if(typeof x === 'string') return x.replace(/<(?=[a-z!\/?])/gi, '\u2039');
  if(Array.isArray(x)) return x.map(safe);
  if(x && typeof x === 'object'){ var o = Object.create(null); Object.keys(x).forEach(function(k){ if(k !== '__proto__') o[safe(k)] = safe(x[k]); }); return o; }
  return x;
}
function good(k, v){
  if(!OK[k] || typeof v !== 'string') return null;
  if(WORDS[k]) return WORDS[k].test(v) ? v : null;
  try{ var d = JSON.parse(v); return d && typeof d === 'object' ? JSON.stringify(safe(d)) : null; }catch(e){ return null; }
}
function read(text){
  var f; try{ f = JSON.parse(text); }catch(e){ return null; }
  if(!f || f.app !== 'sharp-basics' || f.version !== 1 || !f.data || typeof f.data !== 'object') return null;
  var o = {}, n = 0; Object.keys(f.data).forEach(function(k){ var v = good(k, f.data[k]); if(v != null){ o[k] = v; n++; } });
  return n ? o : null;
}
function put(o){   // all or nothing: a full browser store puts everything back as it was
  var was = {}; try{ Object.keys(o).forEach(function(k){ was[k] = localStorage.getItem(k); localStorage.setItem(k, o[k]); }); return true; }
  catch(e){ Object.keys(was).forEach(function(k){ try{ if(was[k] == null) localStorage.removeItem(k); else localStorage.setItem(k, was[k]); }catch(x){} }); return false; }
}
function btn(t, fn){ var b = document.createElement('button'); b.type = 'button'; b.textContent = t; if(box.look) b.style.cssText = box.look; b.addEventListener('click', fn); box.row.insertBefore(b, box.before); return b; }
var msg = document.createElement('span'); msg.setAttribute('role', 'status'); msg.style.flexBasis = '100%';
function say(t){ msg.textContent = t; }
function download(f){
  var u = URL.createObjectURL(f), a = document.createElement('a'); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function(){ URL.revokeObjectURL(u); }, 6e4); say('Saved as ' + f.name + '. It has your numbers and notes in it, so keep it private.');
}
btn('Save a copy', function(){
  var o = gather(); if(!Object.keys(o).length){ say('Nothing to save yet. Use a tool or a lesson first.'); return; }
  var f = new File([JSON.stringify({ app: 'sharp-basics', version: 1, saved: new Date().toISOString().slice(0, 10), data: o })], 'my-sharp-copy.txt', { type: 'text/plain' });
  // iPhone and iPad: the share sheet has "Save to Files". Everything else downloads.
  if(window.matchMedia && matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] }))
    navigator.share({ files: [f] }).then(function(){ say('Done. The file has your numbers and notes in it, so keep it private.'); }, function(e){ if(!e || e.name !== 'AbortError') download(f); });
  else download(f);
});
var pick = document.createElement('input'); pick.type = 'file'; pick.accept = '.txt,text/plain'; pick.hidden = true; pick.setAttribute('aria-label', 'Choose your Sharp copy');
pick.addEventListener('change', function(){
  var f = pick.files && pick.files[0]; pick.value = ''; if(!f) return;
  var bad = 'That isn\'t a Sharp copy, so nothing changed. Look for a file called my-sharp-copy.txt.';
  if(f.size > MAX){ say(bad); return; }
  var r = new FileReader(); r.onerror = function(){ say('Couldn\'t open that file. Nothing changed.'); };
  r.onload = function(){
    var o = read(String(r.result)); if(!o){ say(bad); return; }
    if(!confirm('Load this copy? It replaces what\'s on this device for: ' + names(o).join(', ') + '. This can\'t be undone.')){ say('Nothing changed.'); return; }
    window.SharpClearing = true;   // the page's own saving stays out of the way until it reloads
    if(put(o)) location.reload(); else { window.SharpClearing = false; say('This browser is out of space, so nothing changed.'); }
  };
  r.readAsText(f);
});
btn('Load a copy', function(){ pick.click(); });
box.row.appendChild(pick); box.row.appendChild(msg);
})();
