// The settings area. Everything is remembered on this device.
export const touchy = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 1;
const FRESH = { style: 'stick', walk: touchy ? 'on' : 'off', help: touchy ? 'some' : 'off', edge: touchy ? 'on' : 'off', spot: 'on', turn: 1, size: touchy && Math.min(screen.width, screen.height) > 700 ? 1.3 : 1, side: 'right', balance: 'normal', level: 'auto', bright: 1, quality: 'auto', far: 1, shake: 'on', music: .7, voice: 1, fx: .8, subs: 'normal' };
export const opt = { ...FRESH }; try { const s = JSON.parse(localStorage.getItem('cheese-settings')) || {}; for (const k in FRESH) if (typeof s[k] === typeof FRESH[k]) opt[k] = s[k]; } catch {}
const pick = (...o) => o, YES = pick(['on', 'On'], ['off', 'Off']), PAGE = [
  ['Controls', [
    ['style', 'Steer with', pick(['stick', 'Stick'], ['arrows', 'Arrows'], ['tilt', 'Tilt']), 'touch'],
    ['walk', 'Walk by himself', YES, '', 'You only steer and hop'],
    ['help', 'Steering help', pick(['off', 'Off'], ['some', 'Some'], ['lots', 'Lots']), '', 'Nudges him toward the next landing'],
    ['edge', 'Stop at edges', YES, '', 'He waits for your hop'],
    ['spot', 'Landing spot', YES, '', 'Green spot shows where your hop comes down'],
    ['turn', 'Turning', [.6, 1.4, .1], '', '', ['Gentle', 'Sharp']],
    ['size', 'Button size', [.8, 1.5, .1], 'touch', '', ['Small', 'Big']],
    ['side', 'Hop button', pick(['left', 'Left'], ['right', 'Right']), 'touch']]],
  ['Riding', [['level', 'Challenge', pick(['easy', 'Easy'], ['auto', 'Grows with me'], ['hard', 'Hard']), '', 'Used from the next mission on'], ['balance', 'Balance', pick(['off', 'Never falls'], ['easy', 'Easy'], ['normal', 'Normal'], ['hard', 'Hard']), '', 'Turn too much and the cheese tips over']]],
  ['Picture', [
    ['bright', 'Brightness', [.6, 1.7, .05], '', '', ['Dark', 'Bright']],
    ['far', 'Camera', [.8, 1.35, .05], '', '', ['Close', 'Far']],
    ['quality', 'Quality', pick(['auto', 'Auto'], ['low', 'Fast'], ['high', 'Best'])],
    ['shake', 'Camera shake', YES]]],
  ['Sound', [['music', 'Music', [0, 1, .05]], ['voice', 'Voices', [0, 1, .05]], ['fx', 'Effects', [0, 1, .05]], ['subs', 'Subtitles', pick(['off', 'Off'], ['normal', 'Normal'], ['big', 'Big'])]]]];
let tell = () => {};
const keep = () => { try { localStorage.setItem('cheese-settings', JSON.stringify(opt)); } catch {} };
/** Tilt needs a yes from the phone, and it can only be asked for during a tap. */
export async function askTilt() { const D = window.DeviceOrientationEvent; if (!D) return false; if (!D.requestPermission) return true; try { return await D.requestPermission() === 'granted'; } catch { return false; } }
export function buildSettings(box, changed) {
  tell = changed; const make = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
  const draw = () => { box.replaceChildren(); for (const [title, rows] of PAGE) {
    const part = make('section'); part.append(make('h3', '', title)); let any = 0;
    for (const [key, name, kind, only, note, ends] of rows) {
      if (only === 'touch' && !touchy) continue; any++; const row = make('div', 'row'), label = make('div', 'name', name); label.id = 'l-' + key; if (note) label.append(make('small', '', note)); row.append(label);
      if (Array.isArray(kind[0])) {
        const g = make('div', 'seg'); g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-labelledby', label.id);
        for (const [v, t] of kind) { const b = make('button', '', t); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', opt[key] === v); b.onclick = async () => { if (key === 'style' && v === 'tilt' && !await askTilt()) { label.querySelector('small')?.remove(); label.append(make('small', 'bad', 'Tilt is not allowed or not available on this device')); return; } opt[key] = v; for (const q of g.children) q.setAttribute('aria-checked', q === b); keep(); tell(key); }; g.append(b); } row.append(g);
      } else {
        const w = make('div', 'slide'), i = make('input'); i.type = 'range'; [i.min, i.max, i.step] = kind; i.value = opt[key]; i.setAttribute('aria-labelledby', label.id); i.oninput = () => { opt[key] = +i.value; keep(); tell(key); }; if (ends) w.append(make('span', '', ends[0])); w.append(i); if (ends) w.append(make('span', '', ends[1])); row.append(w);
      }
      part.append(row);
    }
    if (any) box.append(part);
  } const r = make('button', 'reset', 'Put everything back'); r.type = 'button'; r.onclick = () => { Object.assign(opt, FRESH); keep(); draw(); tell('all'); }; box.append(r); }; draw();
}
