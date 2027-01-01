// Casting call: three candidate voices for every speaking part, three real lines each, and a page to listen to them on.
//   node tools/voices/audition.mjs check     is the key right, which plan, how many credits are left (costs nothing)
//   node tools/voices/audition.mjs find      search the ElevenLabs voice library, keep the best three per part (costs nothing)
//   node tools/voices/audition.mjs render    make the samples. About 3,500 credits. Refuses above LIMIT or above what the account has left
//   node tools/voices/audition.mjs sheet     write the listening sheet again
// The key is never in this project: the session's network adds it to requests to api.elevenlabs.io. Elsewhere, set ELEVENLABS_API_KEY.
// This file can not record the whole game: it only knows the lines in cast.json.
import fs from 'node:fs'; import path from 'node:path';
const here = import.meta.dirname, BASE = process.env.ELEVEN_BASE ?? 'https://api.elevenlabs.io';
export const LIMIT = 6000, VOICES = 3;
const OUT = process.env.ELEVEN_OUT ?? path.resolve(here, '../../refs/review/voices');
export const cast = JSON.parse(fs.readFileSync(`${here}/cast.json`));
/** How a line is said. Only Eleven v3 reads these; they are never spoken and older models do not get them. */
const TAG = { calm: '', warm: '[warmly] ', hurt: '[quietly, hurt] ', hard: '[firmly] ', shout: '[shouting] ' };
export const credits = () => Object.values(cast).reduce((a, c) => a + c.lines.reduce((b, [m, t]) => b + (TAG[m] + t).length, 0) * VOICES, 0);
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

async function call(url, body, method) {
  const r = await fetch(BASE + url, { method: method ?? (body ? 'POST' : 'GET'), headers: { ...(process.env.ELEVENLABS_API_KEY ? { 'xi-api-key': process.env.ELEVENLABS_API_KEY } : {}), ...(body ? { 'content-type': 'application/json' } : {}) }, body: body && JSON.stringify(body) });
  if (r.ok) return r; const t = await r.text(); let d = {}; try { d = JSON.parse(t).detail ?? {}; } catch { /* not JSON */ }
  const e = new Error(d.status === 'api_key_id_used_as_api_key' ? 'The saved value is the ID of a key, not the key. The key starts with sk_ and is shown once, when it is created.' : `${r.status} ${d.status ?? ''} ${d.message ?? t.slice(0, 200)}`); e.status = r.status; e.code = d.status ?? ''; throw e;
}
const json = async (...a) => (await call(...a)).json();

/** How well a library voice fits a part: its own words, its age and accent, and how many people already rely on it. */
export function fit(v, c) {
  const words = [v.name, v.description, v.descriptive, v.use_case, v.accent].join(' ').toLowerCase(), has = (l) => l.filter((w) => words.includes(w)).length, place = (l, x) => { const i = l.indexOf((x ?? '').toLowerCase()); return i < 0 ? -2 : (l.length - i) / l.length; };
  return has(c.good) * 1.5 - has(c.bad) * 4 + place(c.filters.age, v.age) * 2 + place(c.filters.accent, v.accent) * 2 + Math.log10(1 + (v.usage_character_count_1y ?? 0)) * .35 + (/conversational|characters/.test(v.use_case ?? '') ? 1.5 : 0) - (v.category === 'famous' ? 99 : 0) - (v.live_moderation_enabled ? 1 : 0);
}
async function check() { const s = await json('/v1/user/subscription'), left = s.character_limit - s.character_count; console.log(`Key works. Plan: ${s.tier}. Credits left: ${left}. The samples need about ${credits()}.`); return { ...s, left }; }
async function find() {
  const out = {}, taken = new Set();
  for (const [who, c] of Object.entries(cast)) {
    const pool = new Map();
    for (const q of c.search) for (const age of c.filters.age) { const p = new URLSearchParams({ page_size: 40, language: 'en', search: q, age }); if (c.filters.gender) p.set('gender', c.filters.gender); for (const v of (await json(`/v1/shared-voices?${p}`)).voices ?? []) pool.set(v.voice_id, v); }
    if (pool.size < 12) for (const age of c.filters.age) { const p = new URLSearchParams({ page_size: 100, language: 'en', age, sort: 'usage_character_count_1y' }); if (c.filters.gender) p.set('gender', c.filters.gender); for (const v of (await json(`/v1/shared-voices?${p}`)).voices ?? []) pool.set(v.voice_id, v); }
    const list = [...pool.values()].filter((v) => !taken.has(v.voice_id) && (!c.filters.gender || v.gender === c.filters.gender)).sort((a, b) => fit(b, c) - fit(a, c)), pick = [];
    for (const v of list) { if (pick.length === VOICES) break; if (pick.some((p) => p.public_owner_id === v.public_owner_id) || c.different && pick.some((p) => p.gender === v.gender && p.age === v.age)) continue; pick.push(v); taken.add(v.voice_id); } // three different speakers
    out[who] = pick.map((v) => ({ voice_id: v.voice_id, owner: v.public_owner_id, name: v.name, gender: v.gender, age: v.age, accent: v.accent, words: v.descriptive, about: (v.description ?? '').slice(0, 240), category: v.category, notice_days: v.notice_period ?? null, rate: v.rate ?? 1, score: +fit(v, c).toFixed(1) })); console.log(who, pool.size, 'looked at ->', out[who].map((v) => v.name).join(' | '));
  }
  fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(`${OUT}/candidates.json`, JSON.stringify(out, null, 1)); return out;
}
async function render() {
  const s = await check(), list = JSON.parse(fs.readFileSync(`${OUT}/candidates.json`)), jobs = [];
  for (const [who, vs] of Object.entries(list)) vs.slice(0, VOICES).forEach((v, i) => cast[who].lines.forEach(([mood, text], j) => { const file = `${who.toLowerCase()}/${'ABC'[i]}-${slug(v.name)}-${j + 1}.mp3`; if (!fs.existsSync(`${OUT}/${file}`)) jobs.push({ who, v, mood, text, file }); }));
  const models = await json('/v1/models'), v3 = models.some((m) => m.model_id === 'eleven_v3' && m.can_do_text_to_speech !== false), model = v3 ? 'eleven_v3' : 'eleven_multilingual_v2', need = jobs.reduce((a, q) => a + ((v3 ? TAG[q.mood] : '') + q.text).length * Math.max(1, q.v.rate), 0);
  if (need > LIMIT) throw new Error(`This would use ${need} credits, over the limit of ${LIMIT}. Nothing was made.`); if (need > s.left) throw new Error(`This needs ${need} credits and the account has ${s.left}. Nothing was made and nothing was bought.`);
  const mine = []; let used = 0;
  const say = async (q) => call(`/v1/text-to-speech/${q.v.voice_id}?output_format=mp3_44100_128`, { text: (v3 ? TAG[q.mood] : '') + q.text, model_id: model, seed: 7 });
  try { for (const q of jobs) {
    let r; try { r = await say(q); } catch (e) { if (e.status !== 404 || mine.includes(q.v.voice_id)) throw e; for (const id of mine.splice(0)) await call(`/v1/voices/${id}`, null, 'DELETE'); await call(`/v1/voices/add/${q.v.owner}/${q.v.voice_id}`, { new_name: `Rekindle audition ${q.v.name}`.slice(0, 90) }); mine.push(q.v.voice_id); r = await say(q); } // some plans only speak with voices in your own list: borrow it, then give it back
    fs.mkdirSync(path.dirname(`${OUT}/${q.file}`), { recursive: true }); fs.writeFileSync(`${OUT}/${q.file}`, Buffer.from(await r.arrayBuffer())); used += +(r.headers.get('character-cost') ?? q.text.length); console.log(q.file);
  } } finally { for (const id of mine.splice(0)) await call(`/v1/voices/${id}`, null, 'DELETE').catch(() => {}); } // only the ones this run added
  fs.writeFileSync(`${OUT}/run.json`, JSON.stringify({ model, samples: jobs.length, credits: used, plan: s.tier }, null, 1)); console.log(jobs.length, 'samples,', used, 'credits'); sheet();
}
function sheet() {
  const list = JSON.parse(fs.readFileSync(`${OUT}/candidates.json`)), esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`), rows = (who) => list[who].map((v, i) => ({ v, L: 'ABC'[i], files: cast[who].lines.map((_, j) => `${who.toLowerCase()}/${'ABC'[i]}-${slug(v.name)}-${j + 1}.mp3`) }));
  const md = ['# Rekindle voices: pick by ear', '', 'Three candidates per part, the same three lines each. Open `index.html` to play them side by side, then answer with letters, like "Micah B, Nadia A".', ''], html = [];
  for (const [who, c] of Object.entries(cast)) { if (!list[who]) continue; md.push(`## ${c.name}`, '', `${c.want}`, '', `| | Voice | What the library says | ${c.lines.map((_, j) => `Line ${j + 1}`).join(' | ')} |`, `|---|---|---|${c.lines.map(() => '---').join('|')}|`); html.push(`<section><h2>${esc(c.name)}</h2><p>${esc(c.want)}</p><ol>${c.lines.map(([, t]) => `<li>${esc(t)}</li>`).join('')}</ol>`);
    for (const r of rows(who)) { md.push(`| ${r.L} | ${r.v.name.replace(/\|/g, '/')} | ${[r.v.gender, r.v.age, r.v.accent, r.v.words].filter(Boolean).join(', ').replace(/_/g, ' ')} | ${r.files.map((f) => `[play](${f})`).join(' | ')} |`); html.push(`<div><b>${r.L}</b> ${esc(r.v.name)}${r.files.map((f, j) => `<label>Line ${j + 1}<audio controls preload="none" src="${f}"></audio></label>`).join('')}</div>`); } md.push('', ...c.lines.map(([, t], j) => `${j + 1}. "${t}"`), ''); html.push('</section>'); }
  md.push('Voices are from the ElevenLabs voice library. Nothing here is in the game yet.', ''); fs.writeFileSync(`${OUT}/README.md`, md.join('\n'));
  fs.writeFileSync(`${OUT}/index.html`, `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Rekindle voices</title><style>body{background:#23252a;color:#eee;font:16px/1.5 system-ui,sans-serif;max-width:60rem;margin:auto;padding:1.5rem}h1,h2{color:#86c4cc}section{border-top:1px solid #fff2;padding:1rem 0}div{background:#3a2a48;padding:.8rem;margin:.6rem 0;border-radius:6px}label{display:block;margin-top:.4rem}audio{display:block;width:100%;height:40px}</style><h1>Pick by ear</h1><p>Same three lines for every voice. Answer with letters, like "Micah B, Nadia A".</p>${html.join('')}</html>\n`);
}
if (process.argv[1] === import.meta.filename) { const f = { check, find, render, sheet }[process.argv[2]]; if (!f) { console.log('node tools/voices/audition.mjs check | find | render | sheet'); process.exit(1); } await f().catch((e) => { console.error(e.message); process.exitCode = 1; }); }
