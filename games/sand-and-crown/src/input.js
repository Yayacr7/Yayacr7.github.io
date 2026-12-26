// Keyboard, mouse, gamepad and touch all become the same few actions.
import { clamp } from './engine.js';
export const I = { mx: 0, my: 0, lx: 0, ly: 0, h: {}, p: {}, sens: 1, invert: false, touch: matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches, live: false, wantLock: false };
const K = { Space: 'dodge', ShiftLeft: 'sprint', ShiftRight: 'sprint', KeyE: 'use', KeyF: 'heavy', KeyQ: 'lock', KeyJ: 'attack', KeyK: 'block', KeyL: 'heavy', Enter: 'ok', Escape: 'pause', KeyP: 'pause', KeyR: 'call' }, keys = new Set(), dn = {}; let pad = {};
export const press = a => { dn[a] = true; I.h[a] = true; }, release = a => { I.h[a] = false; };
export function initInput(cv) {
  addEventListener('keydown', e => { if (e.target.closest?.('input,select')) return; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code) && I.live) e.preventDefault(); if (e.repeat) return; keys.add(e.code); const a = K[e.code]; if (a) press(a); });
  addEventListener('keyup', e => { keys.delete(e.code); const a = K[e.code]; if (a) release(a); }); addEventListener('blur', () => { keys.clear(); I.h = {}; });
  cv.addEventListener('mousedown', e => { if (!I.live || I.touch) return; if (I.wantLock && document.pointerLockElement !== cv) cv.requestPointerLock?.()?.catch?.(() => {}); press(e.button === 2 ? 'block' : e.button === 1 ? 'lock' : 'attack'); }); addEventListener('mouseup', e => release(e.button === 2 ? 'block' : e.button === 1 ? 'lock' : 'attack')); addEventListener('contextmenu', e => { if (I.live) e.preventDefault(); });
  addEventListener('mousemove', e => { if (I.live && (document.pointerLockElement === cv || (e.buttons && e.target === cv))) { I.lx += e.movementX * .0024 * I.sens; I.ly += e.movementY * .0021 * I.sens * (I.invert ? -1 : 1); } });
  document.addEventListener('pointerlockchange', () => { I.locked = document.pointerLockElement === cv; if (!I.locked && I.wasLocked && I.live && I.wantLock) dn.pause = true; I.wasLocked = I.locked; });
}
export const unlock = () => { I.wasLocked = false; document.exitPointerLock?.(); };
export function initTouch(el) { // left half: a stick that appears under your thumb. right half: look. buttons: data-a
  const st = el.querySelector('.stick'), kn = st.firstElementChild; let sid = null, sx = 0, sy = 0, lid = null, lx = 0, ly = 0;
  const show = () => { if (!I.touch) { I.touch = true; document.body.classList.add('touch'); } };
  addEventListener('touchstart', e => { show(); if (!I.live) return; for (const t of e.changedTouches) { const b = t.target.closest?.('[data-a]'); if (b) { e.preventDefault(); press(b.dataset.a); b.classList.add('on'); b._id = t.identifier; continue; } if (!t.target.closest?.('#touch,canvas')) continue; e.preventDefault(); if (t.clientX < innerWidth * .45 && sid === null) { sid = t.identifier; sx = t.clientX; sy = t.clientY; st.style.cssText = `left:${sx}px;top:${sy}px;opacity:1`; } else if (lid === null) { lid = t.identifier; lx = t.clientX; ly = t.clientY; } } }, { passive: false });
  addEventListener('touchmove', e => { if (!I.live) return; for (const t of e.changedTouches) { if (t.identifier === sid) { e.preventDefault(); const x = clamp((t.clientX - sx) / 52, -1, 1), y = clamp((t.clientY - sy) / 52, -1, 1); I.tx = x; I.ty = -y; kn.style.transform = `translate(${x * 34}px,${y * 34}px)`; } else if (t.identifier === lid) { e.preventDefault(); I.lx += (t.clientX - lx) * .0058 * I.sens; I.ly += (t.clientY - ly) * .0048 * I.sens; lx = t.clientX; ly = t.clientY; } } }, { passive: false });
  const end = e => { for (const t of e.changedTouches) { if (t.identifier === sid) { sid = null; I.tx = I.ty = 0; st.style.opacity = .35; kn.style.transform = ''; st.style.left = st.style.top = ''; } if (t.identifier === lid) lid = null; el.querySelectorAll('[data-a]').forEach(b => { if (b._id === t.identifier) { release(b.dataset.a); b.classList.remove('on'); b._id = null; } }); } }; addEventListener('touchend', end); addEventListener('touchcancel', end);
}
export function pollInput(dt) {
  const k = c => keys.has(c); let x = (k('KeyD') || k('ArrowRight') ? 1 : 0) - (k('KeyA') || k('ArrowLeft') ? 1 : 0), y = (k('KeyW') || k('ArrowUp') ? 1 : 0) - (k('KeyS') || k('ArrowDown') ? 1 : 0); if (I.tx || I.ty) { x = I.tx; y = I.ty; }
  const g = navigator.getGamepads?.().find?.(q => q && q.connected && q.mapping === 'standard'); if (g) { const z = v => Math.abs(v) < .18 ? 0 : (v - Math.sign(v) * .18) / .82; if (z(g.axes[0]) || z(g.axes[1])) { x = z(g.axes[0]); y = -z(g.axes[1]); } I.lx += z(g.axes[2]) * dt * 2.9 * I.sens; I.ly += z(g.axes[3]) * dt * 2.1 * I.sens; const B = { 0: 'dodge', 1: 'use', 2: 'attack', 3: 'heavy', 4: 'block', 5: 'attack', 6: 'block', 7: 'heavy', 9: 'pause', 10: 'sprint', 11: 'lock' }; for (const i in B) { const on = g.buttons[i]?.pressed; if (on && !pad[i]) { press(B[i]); if (i === '0') dn.ok = true; } if (!on && pad[i]) release(B[i]); pad[i] = on; } }
  const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } I.mx = x; I.my = y; I.p = {}; for (const a in dn) { I.p[a] = true; delete dn[a]; }
}
export const look = () => { const r = [I.lx, I.ly]; I.lx = I.ly = 0; return r; };
