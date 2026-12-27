// Every line anybody says, from the script, the radio talks and the barks: [{ pack, who, text, mood, slot }].
import fs from 'node:fs';
export const keyOf = (who, text) => { let h = 2166136261; for (const c of `${who}|${text}`) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
export function allLines(dir = 'story') {
  const st = JSON.parse(fs.readFileSync(`${dir}/story.json`)), ink = fs.readFileSync(`${dir}/tale.ink`, 'utf8').replace(/\/\/.*$/gm, ''), out = [], seen = new Set();
  const add = (pack, who, text, mood = 'calm', slot = 0, variant) => { const k = `${pack}|${who}|${text}`; if (seen.has(k)) return; seen.add(k); out.push({ pack, who, text, mood, slot, variant }); };
  const next = {}; for (const s of st.scenes) s.lines.forEach((l, i) => { const slot = Math.min((s.lines[i + 1]?.start ?? s.duration) - l.start - .12, l.end - l.start + .5); next[l.id] = [s.id, l.mood, slot]; add(s.id, l.who, l.text, l.mood, slot); });
  let knot = ''; for (const row of ink.split('\n')) {
    const k = row.match(/^=== (\w+)/); if (k) { knot = k[1]; continue; } const at = next[knot];
    for (const m of row.replace(/#\w.*$/, '').replace(/\[[^\]]*\]/g, '').matchAll(/([A-Z]{4,}): ([^|}]+)/g)) at ? add(at[0], m[1], m[2].trim(), at[1], at[2], knot) : add('play', m[1], m[2].trim());
  }
  for (const s of st.steps) if (s.bark) { const [, w, t] = s.bark.match(/^(?:(\w+): )?(.*)$/); add('play', w ? w.toUpperCase() : 'MICAH', t); }
  for (const b of [...st.barks, ...JSON.parse(fs.readFileSync(`${dir}/extra.json`)).barks]) for (const t of b.lines) add('play', b.kind.startsWith('hunter') ? 'CRANE' : 'SOMEONE', t, b.kind === 'hunter_chase' || b.kind === 'civilian_panic' ? 'shout' : 'calm');
  return out;
}
