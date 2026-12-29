// Keyboard, mouse, touch and gamepad become one thing: a direction or a place to aim for, plus presses.
export class Input {
  constructor(el) {
    this.keys = new Set(); this.pressed = 0; this.any = 0; this.held = false; this.ptr = null; this.mode = 'keys'; this.onKey = null; this.touch = false; let id = null, sx = 0, sy = 0, st = 0, moved = 0;
    addEventListener('keydown', e => { if (e.target.closest?.('button,input,select') && (e.code === 'Space' || e.code === 'Enter' || e.code.startsWith('Arrow'))) return; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); if (e.repeat) return; this.keys.add(e.code); this.any++; if (e.code !== 'Escape' && e.code !== 'KeyP' && !e.code.startsWith('Meta')) this.held = true; if (e.code === 'Space' || e.code === 'ShiftLeft') this.pressed++; if (/^(Arrow|Key[WASD])/.test(e.code)) this.mode = 'keys'; this.onKey?.(e.code); });
    addEventListener('keyup', e => { this.keys.delete(e.code); if (!this.keys.size) this.held = false; }); addEventListener('blur', () => { this.keys.clear(); this.held = false; });
    el.addEventListener('pointerdown', e => { this.any++; this.held = true; if (e.pointerType !== 'mouse') { this.touch = true; if (id !== null) { this.pressed++; return; } id = e.pointerId; sx = e.clientX; sy = e.clientY; st = performance.now(); moved = 0; this.base = { ...this.cur || { x: 0, y: 0 } }; this.mode = 'drag'; } else { this.mode = 'mouse'; this.pressed++; this.ptr = [e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2]; } });
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 1) this.mode = 'mouse'; this.ptr = [e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2]; } else if (e.pointerId === id) { moved = Math.max(moved, Math.hypot(e.clientX - sx, e.clientY - sy)); const k = 9 / Math.min(innerWidth, innerHeight) * 2; this.drag = { x: this.base.x + (e.clientX - sx) * k, y: this.base.y - (e.clientY - sy) * k }; } });
    const up = e => { this.held = false; if (e.pointerId === id) { if (moved < 14 && performance.now() - st < 260) this.pressed++; id = null; } }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
  surge() { const p = this.pressed > 0; this.pressed = 0; return p; }
  /** what the rules want. R = vessel radius, cur = where Bit is */
  read(R, cur) {
    this.cur = cur; const g = navigator.getGamepads?.()[0]; let gx = 0, gy = 0; if (g) { const dz = v => Math.abs(v) < .18 ? 0 : v; gx = dz(g.axes[0] || 0); gy = -dz(g.axes[1] || 0); const a = g.buttons[0]?.pressed; if (a && !this.ga) this.pressed++; this.ga = a; if (gx || gy) this.mode = 'pad'; }
    const surge = this.surge(); if (this.mode === 'pad') return { x: gx, y: gy, surge }; if (this.mode === 'mouse' && this.ptr) { const a = Math.max(.6, innerWidth / innerHeight); return { tx: this.ptr[0] * R * Math.min(1.5, a), ty: this.ptr[1] * R * 1.15, surge }; } if (this.mode === 'drag' && this.drag) { const l = Math.hypot(this.drag.x, this.drag.y); if (l > R) { this.drag.x *= R / l; this.drag.y *= R / l; } return { tx: this.drag.x, ty: this.drag.y, surge }; }
    const K = (...c) => c.some(k => this.keys.has(k)) ? 1 : 0; return { x: K('KeyD', 'ArrowRight') - K('KeyA', 'ArrowLeft'), y: K('KeyW', 'ArrowUp') - K('KeyS', 'ArrowDown'), surge };
  }
}
