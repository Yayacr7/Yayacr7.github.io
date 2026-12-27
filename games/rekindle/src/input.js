// Keyboard + mouse, gamepad and touch, all as the same few actions.
const KEYS = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', Space: 'jump', ShiftLeft: 'sprint', ShiftRight: 'sprint', KeyE: 'dash', KeyF: 'surge', KeyC: 'crouch', ControlLeft: 'crouch', Tab: 'skip', Digit1: 'one', Digit2: 'two', KeyJ: 'attack', KeyL: 'lens' };
const PAD = { 0: 'jump', 5: 'surge', 7: 'sprint', 4: 'dash', 2: 'attack', 1: 'crouch', 3: 'skip', 9: 'pause', 12: 'one', 13: 'two', 6: 'lens' };
export class Input {
  constructor(el) {
    this.el = el; this.down = new Set(); this.hit = new Set(); this.up = new Set(); this.look = [0, 0]; this.stick = [0, 0]; this.sens = 1; this.active = false; this.mode = 'keys'; this.padDown = new Set();
    addEventListener('keydown', (e) => { const k = KEYS[e.code]; if (e.code === 'Escape' || e.code === 'KeyP') { this.hit.add('pause'); return; } if (!k) return; if (this.active) e.preventDefault(); if (!e.repeat) this.press(k); this.mode = 'keys'; });
    addEventListener('keyup', (e) => { const k = KEYS[e.code]; if (k) this.release(k); }); addEventListener('blur', () => { for (const k of [...this.down]) this.release(k); });
    el.addEventListener('mousedown', (e) => { if (!this.active || this.mode === 'touch') return; if (document.pointerLockElement !== el) { this.lock(); this.dragging = true; } if (e.button === 0) this.press('attack'); if (e.button === 2) this.press('lens'); }); addEventListener('mouseup', (e) => { this.dragging = false; this.release('attack'); this.release('lens'); }); el.addEventListener('contextmenu', (e) => e.preventDefault());
    addEventListener('mousemove', (e) => { if (this.active && (document.pointerLockElement === el || this.dragging)) { this.look[0] += e.movementX * .0023 * this.sens; this.look[1] += e.movementY * .0021 * this.sens; } });
    document.addEventListener('pointerlockchange', () => { const on = document.pointerLockElement === el; if (this.locked && !on && this.active) this.hit.add('pause'); this.locked = on; });
  }
  lock() { try { const p = this.el.requestPointerLock?.(); p?.catch?.(() => {}); } catch { /* a frame without pointer lock: drag to look */ } }
  unlock() { this.locked = false; document.exitPointerLock?.(); }
  press(k) { if (!this.down.has(k)) { this.down.add(k); this.hit.add(k); } }
  release(k) { if (this.down.delete(k)) this.up.add(k); }
  /** Left thumb moves, right thumb looks, buttons act. */
  touch(root) {
    let L = null, R = null; const knob = root.querySelector('.knob'), base = root.querySelector('.stick');
    root.addEventListener('pointerdown', (e) => { this.mode = 'touch'; const b = e.target.closest('[data-act]'); if (b) { b.setPointerCapture(e.pointerId); this.press(b.dataset.act); b.classList.add('on'); const off = () => { this.release(b.dataset.act); b.classList.remove('on'); b.removeEventListener('pointerup', off); b.removeEventListener('pointercancel', off); }; b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); return; }
      root.setPointerCapture(e.pointerId); if (e.clientX < innerWidth * .45 && !L) { L = { id: e.pointerId, x: e.clientX, y: e.clientY }; base.style.left = e.clientX + 'px'; base.style.top = e.clientY + 'px'; base.classList.add('on'); } else if (!R) R = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
    root.addEventListener('pointermove', (e) => { if (L?.id === e.pointerId) { let x = (e.clientX - L.x) / 52, y = (e.clientY - L.y) / 52; const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } this.thumb = [x, -y]; this.push = d; knob.style.transform = `translate(${x * 40}px,${y * 40}px)`; } else if (R?.id === e.pointerId) { this.look[0] += (e.clientX - R.x) * .0062 * this.sens; this.look[1] += (e.clientY - R.y) * .0048 * this.sens; R.x = e.clientX; R.y = e.clientY; } });
    const off = (e) => { if (L?.id === e.pointerId) { L = null; this.thumb = null; this.push = 0; knob.style.transform = ''; base.classList.remove('on'); } if (R?.id === e.pointerId) R = null; }; root.addEventListener('pointerup', off); root.addEventListener('pointercancel', off);
  }
  poll(dt) {
    let x = (this.down.has('r') ? 1 : 0) - (this.down.has('l') ? 1 : 0), y = (this.down.has('f') ? 1 : 0) - (this.down.has('b') ? 1 : 0); this.fast = this.down.has('sprint');
    if (this.thumb) { [x, y] = this.thumb; this.fast ||= this.push > 1.15; }
    const g = [...(navigator.getGamepads?.() ?? [])].find((p) => p?.connected); if (g) { const dz = (v) => Math.abs(v) < .16 ? 0 : (v - Math.sign(v) * .16) / .84, a = g.axes.map(dz); if (a[0] || a[1]) { x = a[0]; y = -a[1]; this.mode = 'pad'; } this.look[0] += (a[2] ?? 0) * 3.1 * dt * this.sens; this.look[1] += (a[3] ?? 0) * 1.9 * dt * this.sens; g.buttons.forEach((b, i) => { const k = PAD[i]; if (!k) return; if (b.pressed && !this.padDown.has(i)) { this.padDown.add(i); this.mode = 'pad'; this.press(k); } if (!b.pressed && this.padDown.delete(i)) this.release(k); }); }
    const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } this.stick = [x, y];
  }
  end() { this.hit.clear(); this.up.clear(); this.look = [0, 0]; }
  has(k) { return this.hit.has(k); }
}
