// Caper Crew task mini-games: small HTML puzzles, each 5-15 seconds.
// Mouse, touch and keyboard all work (Space/Enter = the big button, 1-4 = pads).
// Every game resolves true (done) or false (closed with Esc / the X).

const COLORS = [
  { id: 'red', hex: '#ff4b5c', name: 'Red' },
  { id: 'blue', hex: '#3d8bff', name: 'Blue' },
  { id: 'yellow', hex: '#ffd23f', name: 'Yellow' },
  { id: 'green', hex: '#3cd070', name: 'Green' },
];

export function openMinigame(task, { sound, reduced = false } = {}) {
  const info = { title: task.name || 'Task', game: task.game || 'dial' };
  const root = document.getElementById('mg');
  root.innerHTML = '';
  root.hidden = false;
  const card = el('div', 'mg-card');
  const head = el('div', 'mg-head');
  const title = el('h2', '', info.title);
  title.id = 'mg-title';
  const close = el('button', 'mg-x', '✕');
  close.type = 'button';
  close.setAttribute('aria-label', 'Close task');
  head.append(title, close);
  const help = el('p', 'mg-help');
  const body = el('div', 'mg-body');
  card.append(head, help, body);
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-labelledby', 'mg-title');
  root.append(card);

  return new Promise((resolve) => {
    let done = false;
    const cleanups = [];
    const finish = (ok) => {
      if (done) return;
      done = true;
      for (const c of cleanups) c();
      if (ok) {
        card.classList.add('mg-win');
        sound && sound.play('task');
        setTimeout(() => { root.hidden = true; root.innerHTML = ''; resolve(true); }, reduced ? 250 : 650);
      } else { root.hidden = true; root.innerHTML = ''; resolve(false); }
    };
    const onKey = (e) => {
      // Escape closes the task only; it must not also reach the game and pause it
      if (e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); finish(false); }
    };
    window.addEventListener('keydown', onKey, true);
    cleanups.push(() => window.removeEventListener('keydown', onKey, true));
    close.onclick = () => finish(false);
    const ctx = { body, help, sound, reduced, finish, cleanups, card };
    ({ dial, claw, wires, simon, vent })[info.game](ctx);
    setTimeout(() => { const f = body.querySelector('button'); if (f) f.focus(); }, 30);
  });
}

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
function keyed(ctx, fn) {
  const h = (e) => { if (fn(e)) { e.preventDefault(); e.stopPropagation(); } };
  window.addEventListener('keydown', h, true);
  ctx.cleanups.push(() => window.removeEventListener('keydown', h, true));
}
function loop(ctx, fn) {
  let last = performance.now(), id = 0, live = true;
  const step = (now) => { if (!live) return; fn(Math.min(0.05, (now - last) / 1000)); last = now; id = requestAnimationFrame(step); };
  id = requestAnimationFrame(step);
  ctx.cleanups.push(() => { live = false; cancelAnimationFrame(id); });
}
function pips(n) {
  const p = el('div', 'mg-pips');
  for (let i = 0; i < n; i++) p.append(el('span'));
  return { node: p, set(k) { [...p.children].forEach((c, i) => c.classList.toggle('on', i < k)); } };
}

// ---- Dial: stop the spinning needle inside the green zone, 3 times ----
function dial(ctx) {
  ctx.help.textContent = 'Stop the needle in the green zone. 3 clicks to open it!';
  const wrap = el('div', 'dial');
  const zone = el('div', 'dial-zone');
  const needle = el('div', 'dial-needle');
  const hub = el('div', 'dial-hub');
  wrap.append(zone, needle, hub);
  const prog = pips(3);
  const btn = el('button', 'mg-big', 'STOP!');
  btn.type = 'button';
  ctx.body.append(wrap, prog.node, btn);
  let ang = 0, hits = 0, speed = 150, target = 0, width = 70, lock = 0;
  const place = () => {
    target = 40 + Math.random() * 280;
    zone.style.background = `conic-gradient(from ${target - width / 2}deg, #3cd070 0deg ${width}deg, transparent ${width}deg 360deg)`;
  };
  place();
  loop(ctx, (dt) => {
    if (lock > 0) { lock -= dt; return; }
    ang = (ang + speed * dt) % 360;
    needle.style.transform = `rotate(${ang}deg)`;
  });
  const press = () => {
    if (lock > 0) return;
    let d = Math.abs(((ang - target + 540) % 360) - 180);
    if (d <= width / 2 + 4) {
      hits++; prog.set(hits); ctx.sound && ctx.sound.play('good');
      wrap.classList.remove('shake');
      if (hits >= 3) { ctx.finish(true); return; }
      speed += 45; width = Math.max(48, width - 8); place(); lock = 0.25;
    } else {
      ctx.sound && ctx.sound.play('fail');
      wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake');
      lock = 0.35;
    }
  };
  btn.onclick = press;
  keyed(ctx, (e) => { if (e.code === 'Space' || e.code === 'Enter') { if (!e.repeat) press(); return true; } return false; });
}

// ---- Claw: drop the claw when it is over the prize, 2 times ----
function claw(ctx) {
  ctx.help.textContent = 'Press GRAB when the claw is right above the sparkly prize. Get 2!';
  const box = el('div', 'claw');
  const rail = el('div', 'claw-rail');
  const arm = el('div', 'claw-arm');
  const hook = el('div', 'claw-hook');
  arm.append(hook);
  const slots = el('div', 'claw-slots');
  const items = [];
  for (let i = 0; i < 5; i++) { const s = el('div', 'claw-item'); slots.append(s); items.push(s); }
  box.append(rail, arm, slots);
  const prog = pips(2);
  const btn = el('button', 'mg-big', 'GRAB!');
  btn.type = 'button';
  ctx.body.append(box, prog.node, btn);
  let x = 0, dir = 1, speed = 0.55, prize = 0, hits = 0, drop = 0;
  const place = () => {
    let p; do { p = Math.floor(Math.random() * 5); } while (p === prize && hits);
    prize = p;
    items.forEach((s, i) => { s.className = 'claw-item' + (i === prize ? ' prize' : ''); });
  };
  place();
  loop(ctx, (dt) => {
    if (drop > 0) {
      drop -= dt;
      const k = drop > 0.35 ? (0.7 - drop) / 0.35 : drop / 0.35;
      hook.style.height = (20 + Math.max(0, k) * 110) + 'px';
      return;
    }
    x += dir * speed * dt;
    if (x > 1) { x = 1; dir = -1; } else if (x < 0) { x = 0; dir = 1; }
    arm.style.left = (6 + x * 76) + '%';
  });
  const press = () => {
    if (drop > 0) return;
    drop = 0.7;
    const slot = Math.round(x * 4);
    const close = Math.abs(x * 4 - prize) < 0.42;
    setTimeout(() => {
      if (close && slot === prize) {
        hits++; prog.set(hits); ctx.sound && ctx.sound.play('good');
        items[prize].classList.add('got');
        if (hits >= 2) { ctx.finish(true); return; }
        speed += 0.2; setTimeout(place, 250);
      } else ctx.sound && ctx.sound.play('fail');
    }, 350);
  };
  btn.onclick = press;
  keyed(ctx, (e) => { if (e.code === 'Space' || e.code === 'Enter') { if (!e.repeat) press(); return true; } return false; });
}

// ---- Wires: connect each colour to the plug of the same colour ----
function wires(ctx) {
  ctx.help.textContent = 'Tap a wire on the left, then the plug with the same colour on the right.';
  const box = el('div', 'wires');
  const left = el('div', 'wires-col');
  const right = el('div', 'wires-col');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'wires-svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('preserveAspectRatio', 'none');
  box.append(left, svg, right);
  ctx.body.append(box);
  const order = COLORS.slice().sort(() => Math.random() - 0.5);
  const lb = [], rb = [];
  let picked = -1, made = 0;
  COLORS.forEach((c, i) => {
    const b = el('button', 'wire-end', String(i + 1));
    b.type = 'button';
    b.style.setProperty('--c', c.hex);
    b.setAttribute('aria-label', `${c.name} wire (${i + 1})`);
    b.onclick = () => pick(i);
    left.append(b); lb.push(b);
  });
  order.forEach((c, j) => {
    const b = el('button', 'wire-end plug', 'ABCD'[j]);
    b.type = 'button';
    b.style.setProperty('--c', c.hex);
    b.setAttribute('aria-label', `${c.name} plug (${'ABCD'[j]})`);
    b.onclick = () => plug(j);
    right.append(b); rb.push(b);
  });
  const pick = (i) => {
    if (lb[i].classList.contains('done')) return;
    picked = i;
    lb.forEach((b, k) => b.classList.toggle('sel', k === i));
    ctx.sound && ctx.sound.play('click');
  };
  const plug = (j) => {
    if (picked < 0 || rb[j].classList.contains('done')) return;
    if (order[j] === COLORS[picked]) {
      const y1 = (picked + 0.5) * 25, y2 = (j + 0.5) * 25;
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      line.setAttribute('d', `M0 ${y1} C 50 ${y1}, 50 ${y2}, 100 ${y2}`);
      line.setAttribute('stroke', COLORS[picked].hex);
      line.setAttribute('stroke-width', '6');
      line.setAttribute('fill', 'none');
      line.setAttribute('vector-effect', 'non-scaling-stroke');
      svg.append(line);
      lb[picked].classList.add('done'); lb[picked].classList.remove('sel'); rb[j].classList.add('done');
      lb[picked].disabled = true; rb[j].disabled = true;
      picked = -1; made++;
      ctx.sound && ctx.sound.play('good');
      if (made >= 4) ctx.finish(true);
      else { const nx = lb.find((b) => !b.disabled); if (nx) nx.focus(); }
    } else {
      ctx.sound && ctx.sound.play('fail');
      rb[j].classList.remove('shake'); void rb[j].offsetWidth; rb[j].classList.add('shake');
    }
  };
  keyed(ctx, (e) => {
    const n = '1234'.indexOf(e.key);
    if (n >= 0) { pick(n); return true; }
    const a = 'abcd'.indexOf(e.key.toLowerCase());
    if (a >= 0 && e.key.length === 1) { plug(a); return true; }
    return false;
  });
}

// ---- Simon: watch the pads light up, then press them in the same order ----
function simon(ctx) {
  ctx.help.textContent = 'Watch the lights, then press them in the same order.';
  const grid = el('div', 'simon');
  const pads = COLORS.map((c, i) => {
    const b = el('button', 'pad', String(i + 1));
    b.type = 'button';
    b.style.setProperty('--c', c.hex);
    b.setAttribute('aria-label', `${c.name} pad (${i + 1})`);
    b.onclick = () => press(i);
    grid.append(b);
    return b;
  });
  const status = el('p', 'mg-status', 'Watch...');
  status.setAttribute('aria-live', 'polite');
  const prog = pips(2);
  ctx.body.append(grid, status, prog.node);
  const tones = [523, 659, 784, 988];
  let seq = [], at = 0, round = 0, showing = true;
  const timers = [];
  ctx.cleanups.push(() => timers.forEach(clearTimeout));
  const flash = (i, ms) => {
    pads[i].classList.add('lit');
    ctx.sound && ctx.sound.tone(tones[i], 0.22, { type: 'triangle', gain: 0.15 });
    timers.push(setTimeout(() => pads[i].classList.remove('lit'), ms));
  };
  const show = () => {
    showing = true; at = 0;
    status.textContent = 'Watch...';
    const gap = ctx.reduced ? 700 : 560;
    seq.forEach((p, k) => timers.push(setTimeout(() => flash(p, gap * 0.6), 800 + k * gap)));
    timers.push(setTimeout(() => { showing = false; status.textContent = 'Your turn!'; }, 800 + seq.length * gap));
  };
  const start = (n) => { seq = []; for (let k = 0; k < n; k++) seq.push(Math.floor(Math.random() * 4)); show(); };
  const press = (i) => {
    if (showing) return;
    flash(i, 180);
    if (seq[at] === i) {
      at++;
      if (at >= seq.length) {
        round++; prog.set(round);
        if (round >= 2) { ctx.finish(true); return; }
        showing = true; status.textContent = 'Nice! One more...';
        timers.push(setTimeout(() => start(4), 700));
      }
    } else {
      ctx.sound && ctx.sound.play('fail');
      status.textContent = 'Oops! Watch again.';
      showing = true;
      timers.push(setTimeout(show, 800));
    }
  };
  keyed(ctx, (e) => { const n = '1234'.indexOf(e.key); if (n >= 0) { if (!e.repeat) press(n); return true; } return false; });
  start(3);
}

// ---- Vent: Mini crawls on by herself; switch lanes to dodge the dust bunnies.
// You cannot fail: a bunny only makes Mini sneeze and slow down for a moment.
function vent(ctx) {
  ctx.help.textContent = 'Dodge the dust bunnies! Tap UP or DOWN (or the arrow keys).';
  const tube = el('div', 'vent');
  const mini = el('div', 'vent-mini');
  tube.append(mini);
  const bar = el('div', 'vent-bar'); const fill = el('i'); bar.append(fill);
  const row = el('div', 'vent-btns');
  const up = el('button', 'mg-big vent-up', 'UP'); up.type = 'button';
  const down = el('button', 'mg-big vent-down', 'DOWN'); down.type = 'button';
  row.append(up, down);
  ctx.body.append(tube, bar, row);
  let lane = 1, prog = 0, slow = 0, spawn = 0.6, sneezes = 0;
  const bunnies = [];
  const place = () => { mini.style.top = (lane * 33.3 + 4) + '%'; };
  place();
  const move = (d) => { const nl = Math.max(0, Math.min(2, lane + d)); if (nl !== lane) { lane = nl; place(); ctx.sound && ctx.sound.play('whoosh'); } };
  up.onclick = () => move(-1); down.onclick = () => move(1);
  keyed(ctx, (e) => {
    if (e.code === 'ArrowUp' || e.code === 'KeyW') { move(-1); return true; }
    if (e.code === 'ArrowDown' || e.code === 'KeyS') { move(1); return true; }
    return false;
  });
  loop(ctx, (dt) => {
    const speed = slow > 0 ? 0.07 : 0.2; // about 5 s with no sneezes
    slow = Math.max(0, slow - dt);
    prog = Math.min(1, prog + speed * dt);
    fill.style.width = Math.round(prog * 100) + '%';
    mini.classList.toggle('sneeze', slow > 0);
    spawn -= dt;
    if (spawn <= 0 && prog < 0.85) {
      spawn = 0.75 + Math.random() * 0.5;
      const b = el('div', 'vent-bunny');
      const bl = Math.floor(Math.random() * 3);
      b.style.top = (bl * 33.3 + 6) + '%';
      tube.append(b);
      bunnies.push({ node: b, lane: bl, x: 100 });
    }
    for (let i = bunnies.length - 1; i >= 0; i--) {
      const bn = bunnies[i];
      bn.x -= dt * 55;
      bn.node.style.left = bn.x + '%';
      if (!bn.hit && bn.lane === lane && bn.x < 22 && bn.x > 8) {
        bn.hit = true; slow = 0.6; sneezes++;
        bn.node.classList.add('poof');
        ctx.sound && ctx.sound.play('achoo');
      }
      if (bn.x < -12) { bn.node.remove(); bunnies.splice(i, 1); }
    }
    if (prog >= 1) ctx.finish(true);
  });
}
