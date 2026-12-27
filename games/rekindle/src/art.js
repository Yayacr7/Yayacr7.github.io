// The drawn layer: titles, freeze names, split panels, slammed words, wipes, bursts and the Keepsake lens.
// A port of Source/Rekindle/Core/MotionArt.h that paints straight onto a 2D canvas. The page is 1920 x 1080.
import { clamp01, smooth } from './memory.js';
const W = 1920, H = 1080, PI = Math.PI, { min, max, sin, cos, hypot, floor } = Math;
const snap = (t) => { t = clamp01(t) - 1; return t * t * (2.9 * t + 1.9) + 1; }, out3 = (t) => { t = 1 - clamp01(t); return 1 - t * t * t; }, hash = (n) => { const s = sin(n * 12.9898 + 4.1414) * 43758.547; return s - floor(s); };
const INK = [.012, .010, .020, 1], PAPER = [.93, .89, .80, 1], HOT = [.95, .05, .18, 1], fade = (c, k) => [c[0], c[1], c[2], c[3] * clamp01(k)];
const s8 = (v) => { v = clamp01(v); return Math.round(255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055)); }, css = (c) => `rgba(${s8(c[0])},${s8(c[1])},${s8(c[2])},${c[3].toFixed(3)})`;
export const FONT = 'Anton, "Arial Narrow", Impact, sans-serif', THIN = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
export const BOOT = ['KEEPSAKE LENS  /  UNIT 1 OF 1', 'CELL 11%   HOLDING', 'IRIS MATCH   DUNN, M.', 'LAST WORN 2,191 DAYS AGO', 'POWER SENSE   LISTENING', 'WELCOME BACK'];

export class Art {
  constructor(canvas) { this.cv = canvas; this.g = canvas.getContext('2d'); this.panels = []; }
  begin() { const { cv, g } = this, w = cv.clientWidth, h = cv.clientHeight, r = min(devicePixelRatio || 1, 1.5); if (cv.width !== Math.round(w * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); } g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    const k = max(cv.width / W, cv.height / H), f = min(cv.width / W, cv.height / H); this.fit = f; this.k = k; g.setTransform(k, 0, 0, k, (cv.width - W * k) / 2, (cv.height - H * k) / 2); this.empty = true; }
  poly(p, c) { if (c[3] <= .003) return; const g = this.g; g.fillStyle = css(c); g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.fill(); this.empty = false; }
  slab(x0, x1, y0, y1, lean, c) { if (x1 > x0) this.poly([x0 + lean, y0, x1 + lean, y0, x1, y1, x0, y1], c); }
  dot(x, y, r, c) { if (r < .6 || c[3] <= .003) return; const g = this.g; g.fillStyle = css(c); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); this.empty = false; }
  dots(list, c) { if (c[3] <= .003 || !list.length) return; const g = this.g; g.fillStyle = css(c); g.beginPath(); for (const [x, y, r] of list) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } g.fill(); }
  arc(x, y, r, th, a, b, c) { if (c[3] <= .003 || r <= 0) return; const g = this.g; g.strokeStyle = css(c); g.lineWidth = th; g.beginPath(); g.arc(x, y, r + th / 2, a, b); g.stroke(); }
  line(ax, ay, bx, by, th, c) { if (c[3] <= .003) return; const g = this.g; g.strokeStyle = css(c); g.lineWidth = th; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); }
  font(size, heavy) { this.g.font = heavy ? `${size}px ${FONT}` : `600 ${size}px ${THIN}`; }
  wide(t, size, heavy = true) { this.font(100, heavy); return this.g.measureText(t).width * size / 100; }
  text(t, x, y, size, angle, scale, c, heavy = true) { if (!t || c[3] <= .003 || scale <= .01) return; const g = this.g; g.save(); g.translate(x, y); g.rotate(angle * PI / 180); g.scale(scale, scale); this.font(size, heavy); g.fillStyle = css(c); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, size * .04); g.restore(); this.empty = false; }
  words(t, size, heavy, run) { const all = this.wide(t, size, heavy); let i = 0, n = 0; for (const w of t.split(' ')) { if (w) run(n++, w, -all / 2 + this.wide(t.slice(0, i), size, heavy) + this.wide(w, size, heavy) / 2); i += w.length + 1; } return all; }
  halftone(x0, x1, y0, y1, lean, st, c, ph = 0) { const o = []; let row = 0; for (let y = y0 + st / 2; y < y1; y += st, row++) { const k = (y1 - y) / max(y1 - y0, 1); for (let x = x0 + (row % 2) * st / 2; x < x1; x += st) { const t = (x - x0) / max(x1 - x0, 1), r = st * .62 * clamp01(1 - t + .12 * sin(ph + x * .01)); if (r > .6) o.push([x + lean * k, y, r]); } } this.dots(o, c); }

  title(t, len, acc, main, sub, num) {
    const O = out3((t - (len - .42)) / .42), a = out3(t / .30), b = out3((t - .07) / .32), c = out3((t - .16) / .34), sh = O * 2500;
    this.slab(-300 + sh, -300 + 2150 * a + sh, 690, 930, 120, INK); this.slab(-300 + sh * 1.12, -300 + 1990 * b + sh * 1.12, 664, 900, 120, acc); this.halftone(1000 + sh * 1.12, 1000 + 690 * b + sh * 1.12, 670, 896, 120, 26, fade(INK, .2), t); this.slab(-300 + sh * 1.3, -300 + 760 * c + sh * 1.3, 912, 972, 40, PAPER);
    const n = snap((t - .1) / .26); this.text(num, 1656, 572, 520, -7, n, fade(HOT, (1 - O) * .9)); this.text(num, 1640, 560, 520, -7, n, fade(PAPER, 1 - O));
    const fit = min(1, 1240 / max(this.wide(main, 150), 1)); this.words(main, 150, true, (w, s, x) => { const k = snap((t - .2 - w * .11) / .2), cx = 780 + x * fit + (1 - k) * 420 + sh * 1.12; this.text(s, cx + 7, 789, 150, -3, k * fit, fade(PAPER, k)); this.text(s, cx, 782, 150, -3, k * fit, fade(INK, k)); });
    const typed = sub.slice(0, Math.round(clamp01((t - .45) / .5) * sub.length)); this.text(typed, 60 + this.wide(sub, 38, false) / 2 + sh * 1.3 - (this.wide(sub, 38, false) - this.wide(typed, 38, false)) / 2, 942, 38, 0, 1, INK, false);
  }
  freeze(t, len, acc, main, sub, seed) {
    const O = out3((t - (len - .22)) / .22), A = 1 - O;
    for (let k = 0; k < 26; k++) { const g = (k + hash(k + seed) * .8) / 26 * 2 * PI, r1 = 690 + 190 * hash(k * 3 + seed) + (1 - out3(t / .16)) * 500 + O * 500, w = .010 + .030 * hash(k * 7 + seed); this.poly([960 + cos(g) * r1, 540 + sin(g) * r1 * .72, 960 + cos(g - w) * 1200, 540 + sin(g - w) * 1200, 960 + cos(g + w) * 1200, 540 + sin(g + w) * 1200], k % 5 ? INK : acc); }
    const k1 = out3(t / .14), k2 = out3((t - .06) / .16), wide = this.wide(main, 118), fit = min(1, 1450 / max(wide, 1)), w = wide * fit + 190, x0 = -80 - O * 1900;
    this.slab(x0, x0 + (w + 60) * k1, 792, 938, 70, INK); this.slab(x0, x0 + w * k2, 776, 918, 70, PAPER); this.slab(x0, x0 + 90 * k2, 776, 918, 70, acc); this.halftone(x0 + w * .62, x0 + w * k2, 780, 916, 70, 20, fade(acc, .55), 2);
    const s = snap((t - .1) / .16); this.text(main, x0 + 160 + wide * fit / 2, 850, 118, 0, fit * (1.35 - .35 * s), fade(INK, s * A)); const sw = this.wide(sub, 42, false) + 110, k3 = out3((t - .2) / .18); this.slab(x0 + 120, x0 + 120 + sw * k3, 930, 992, 30, acc); this.text(sub, x0 + 135 + sw / 2, 961, 42, 0, 1, fade(INK, (k3 * 2 - 1) * A), false);
  }
  word(t, len, acc, main, mode, seed, calm) {
    const O = smooth((t - (len - .25)) / .25), A = 1 - O;
    if (mode === 'drift') { const fit = min(1, 1500 / max(this.wide(main, 96), 1)); this.words(main, 96, true, (w, s, x) => { const k = smooth((t - w * .16) / .5), z = 1 + .1 * hash(w + seed), cx = 960 + x * fit * 1.12 + (t - 1.3) * (14 + 22 * hash(w * 5 + seed)), cy = 190 + 46 * (hash(w * 3 + seed) - .5) - k * 16; this.text(s, cx + 5, cy + 5, 96, 0, fit * z, fade(acc, k * A * .8)); this.text(s, cx, cy, 96, 0, fit * z, fade(PAPER, k * A)); }); return; }
    if (mode === 'pulse') { for (let b = 0; b < 3; b++) { const p = t - b * .5; if (p < 0) continue; const k = out3(p / .5), r = 70 + 330 * k; for (let s = 0; s < 40; s++) this.arc(1500, 330, r, 14 * (1 - k) + 1, s * PI / 20, (s + .72) * PI / 20, fade(HOT, (1 - k) * A)); this.text(main, 1500, 330 - b * 6, 92, -6, calm ? 1 : 1.35 - .35 * k, fade(PAPER, (1 - k * .8) * A)); } return; }
    const wide = this.wide(main, 128), fit = min(1, 1250 / max(wide, 1)), over = max(0, wide * fit / 2 - 480), x = seed % 2 ? 1300 - over : 620 + over, y = 250, k = clamp01(t / .13), s = calm ? 1 : 2.3 - 1.3 * snap(k), hit = out3((t - .1) / .12), hw = wide * fit / 2 + 90, p = [];
    for (let i = 0; i < 22; i++) { const a = i * 2 * PI / 22, m = a + PI / 22, r = (1.12 + .26 * hash(i + seed * 31)) * hit; p.push(x + cos(a) * hw * .98 * hit, y + sin(a) * 104 * hit, x + cos(m) * hw * r, y + sin(m) * 122 * r); }
    this.poly(p, fade(INK, A)); this.text(main, x + 8, y + 7, 128, -5, fit * s, fade(acc, k * A)); this.text(main, x, y, 128, -5, fit * s, fade(PAPER, k * A));
  }
  split(t, len, acc, n) {
    const O = smooth((t - (len - .3)) / .3), lean = 150, gap = 20, g = this.g, w = (W + lean) / n; this.poly([0, 0, W, 0, W, H, 0, H], fade(INK, smooth(t / .12) * (1 - O)));
    for (let p = 0; p < n; p++) {
      const k = snap((t - p * .13) / .3), f = p % 2 ? -1 : 1, dy = (1 - k) * f * 1250 - O * f * 1250, x0 = -lean + p * w + gap / 2, x1 = x0 + w - gap; this.poly([x0 + lean - 16, dy, x0 + lean, dy, x0, H + dy, x0 - 16, H + dy], p === 0 ? acc : p === 1 ? HOT : PAPER);
      const pic = this.panels[p]; if (!pic) continue; g.save(); g.beginPath(); g.moveTo(x0 + lean, dy); g.lineTo(x1 + lean, dy); g.lineTo(x1, H + dy); g.lineTo(x0, H + dy); g.clip();
      const pw = w - gap + lean, z = 1.03 + .02 * t, ph = H * z, iw = ph * pic.width / pic.height; g.drawImage(pic, x0 + pw / 2 - iw / 2 + (p % 2 ? -1 : 1) * 22 * (t - 1), dy - (ph - H) / 2, iw, ph); g.restore();
    }
  }
  wipe(cover, slash, acc, seed) {
    cover = clamp01(cover); if (cover <= 0) return;
    if (slash) { const k = out3(cover), l = 420, L = W + l * 2 + 400; this.slab(-l - 200, -l - 200 + L * out3(cover * 1.25), 0, H * .52, l, acc); this.slab(W + 200 - (W + l + 400) * k, W + 200, H * .5, H, l / 2, INK); this.slab(-l - 200, -l - 200 + L * k, 0, H * .51, l, INK); return; }
    for (let pass = 0; pass < 2; pass++) { const deep = (j) => (cover * 1.75 - .55 * hash(j + seed * 17) - .16 * (1 + sin(j * .9 + seed))) * (H + 90) + (pass ? 0 : 26), p = [0, -5]; for (let i = 0; i <= 32; i++) { const a = deep(i), x = W * i / 32; p.push(x, max(-5, a)); if (i < 32) p.push(x + W / 64, max(-5, (a + deep(i + 1)) / 2 + 46 * hash(i * 3 + seed))); } p.push(W, -5); this.poly(p, pass ? INK : acc); }
    if (cover >= 1) this.poly([-600, -300, W + 600, -300, W + 600, H + 300, -600, H + 300], INK);
  }
  burst(t, len, acc, x, y, seed, power, calm) {
    const k = clamp01(t / max(len, .01)), go = out3(k * 1.25), A = (1 - smooth((k - .35) / .65)) * (calm ? .35 : 1), st = floor(t * 12);
    for (let ring = 0; ring < 3; ring++) { const n = 30 - ring * 6, c = fade([INK, acc, PAPER][ring], A); for (let i = 0; i < n; i++) { const h = i * 13 + ring * 101 + st * 7 + seed, g = (i + .7 * hash(h)) / n * 2 * PI, w = (.016 + .030 * hash(h + 1)) * (1 - ring * .22), r0 = (150 + 950 * go * (.75 + .5 * hash(h + 2))) * power * (1 - ring * .13), r1 = r0 + (240 + 620 * hash(h + 3)) * (1 - k * .6) * power; this.poly([x + cos(g) * r0, y + sin(g) * r0, x + cos(g - w) * r1, y + sin(g - w) * r1, x + cos(g + w) * r1, y + sin(g + w) * r1], c); } }
    for (let i = 0; i < 44; i++) { const g = i * 2.39996, r = (90 + 760 * go * Math.sqrt((i + 1) / 44)) * power; this.dot(x + cos(g) * r, y + sin(g) * r, 20 * (1 - k) * (.4 + hash(i + seed)) * power, fade(i % 3 ? acc : PAPER, A)); }
  }
  /** tags: [{ x, y, age, text, sub }] in page units. */
  lens(T, len, acc, tags) {
    const left = len - T, open = out3(T / .55) * smooth(left / .28), A = smooth((T - .2) / .4) * smooth(left / .25), CX = W / 2, CY = H / 2, glow = fade(acc, .85 * A), soft = fade(acc, .38 * A), white = fade([.9, .97, 1, 1], .92 * A), shade = fade(INK, .56 * A);
    const lid = (x) => { const u = (x - CX) / CX; return max(0, CY * (1 - open * (1.32 - .30 * u * u))); }, rim = (x) => 150 * (Math.abs(x - CX) / CX) ** 4;
    for (const [fn, c] of [[lid, INK], [rim, fade(INK, .5)]]) { const a = [0, 0], b = [0, H]; for (let k = 0; k <= 32; k++) { const x = W * k / 32; a.push(x, fn(x)); b.push(x, H - fn(x)); } a.push(W, 0); b.push(W, H); this.poly(a, c); this.poly(b, c); }
    const tune = out3((T - .3) / 1.6), rest = smooth((T - 2.1) / .5);
    for (let r = 0; r < 4; r++) { const rad = (96 + 62 * r) * (1 + (1 - tune) * (.5 + .3 * r)) * (1 - .52 * rest), turn = (r % 2 ? -1 : 1) * ((1 - tune) * (3 + r) + T * .16), n = 3 + r, st = 2 * PI / n; for (let p = 0; p < n; p++) this.arc(CX, CY, rad, r === 1 ? 7 : 2.5, turn + p * st, turn + p * st + st * (.35 + .35 * hash(r * 7 + 2)) * max(tune, .05), fade(r === 1 ? glow : soft, 1 - .45 * rest)); }
    for (let k = 0; k < 72 * tune; k++) { const g = k * PI / 36, r = 300 * (1 - .52 * rest), l = k % 6 ? 8 : 20; this.line(CX + cos(g) * r, CY + sin(g) * r, CX + cos(g) * (r + l), CY + sin(g) * (r + l), 2, fade(soft, 1 - .4 * rest)); }
    for (let k = 0; k < 4; k++) { const g = k * PI / 2; this.line(CX + cos(g) * 16, CY + sin(g) * 16, CX + cos(g) * 40, CY + sin(g) * 40, 3, glow); }
    const boot = 1 - smooth((T - 3.1) / .5); BOOT.forEach((s, i) => { const t = s.slice(0, floor(clamp01((T - .45 - i * .26) / .34) * s.length)), c = fade(i === 5 ? white : glow, boot), y = 250 + i * 38; if (t) { this.text(t, 150 + this.wide(t, 28, false) / 2, y, 28, 0, 1, c, false); this.slab(122, 134, y - 8, y + 8, 4, c); } });
    for (let i = 0; i < 7; i++) { const x = 122 + i * 30, want = .35 + .6 * hash(i * 5 + 3), k = snap((T - .5 - i * .09) / .7), h = 200 * clamp01(want * k + .035 * sin(T * 2.1 + i * 1.7) * tune); this.slab(x, x + 18, 570, 770, 0, fade(shade, .7)); this.slab(x, x + 18, 770 - h, 770, 0, i === 4 ? white : glow); this.line(x - 3, 770 - 200 * want, x + 21, 770 - 200 * want, 3, white); }
    for (let k = -30; k <= 30; k++) { const x = CX + k * 22 - (T * 9) % 22; this.line(x, 958, x, 958 + (k % 5 ? 10 : 22), 2, fade(soft, (1 - Math.abs(x - CX) / 660) * 2)); }
    for (const G of tags) this.tag(G, acc, A);
  }
  /** A label pinned to something real in the picture. Also used for objectives. */
  tag(G, acc, A = 1) {
    if (G.age < 0 || G.x < 40 || G.x > W - 40 || G.y < 40 || G.y > H - 40) return; const glow = fade(acc, .85 * A), white = fade([.9, .97, 1, 1], .92 * A), lock = out3(G.age / .32), run = out3((G.age - .22) / .22), r = 190 - 138 * lock;
    for (let c = 0; c < 4; c++) { const sx = c % 2 ? 1 : -1, sy = c >> 1 ? 1 : -1, px = G.x + sx * r, py = G.y + sy * r; this.line(px, py, px - sx * 22, py, 4, fade(white, lock)); this.line(px, py, px, py - sy * 22, 4, fade(white, lock)); }
    this.arc(G.x, G.y, 26 + 12 * (1 - lock), 3, G.age * .8, G.age * .8 + 4.4 * lock, glow); this.dot(G.x, G.y, 5, white);
    const w = max(this.wide(G.text, 32), this.wide(G.sub, 25, false)) + 56, left = G.x + 150 + w > W - 70, kx = G.x + (left ? -96 : 96), by = min(max(G.y - 120, 110), H - 260), bx = left ? max(70, kx - 40 - w) : kx + 40;
    this.line(G.x + (left ? -40 : 40), G.y - 20, G.x + (kx - G.x) * max(run, .42), G.y - 20 + (by + 44 - G.y + 20) * run, 3, glow); this.slab(bx, bx + w * run, by, by + 88, 14, fade(INK, .56 * A)); this.slab(bx, bx + 7, by, by + 88, 14, fade(glow, run));
    [[G.text, 32, 29, white, true], [G.sub, 25, 63, glow, false]].forEach(([s, z, dy, c, h], i) => { const t = s.slice(0, Math.round(clamp01((G.age - .34 - i * .2) / .34) * s.length)); this.text(t, bx + 34 + this.wide(t, z, h) / 2, by + dy, z, 0, 1, c, h); });
  }
}
